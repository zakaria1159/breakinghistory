// app/api/render-video/route.ts - Improved Version
import { NextRequest } from 'next/server';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
import { mkdirSync } from 'fs';

// If you're on Node 18+, global fetch exists. If not, keep node-fetch installed.
import nodeFetch from 'node-fetch';
const fetchImpl: typeof fetch = (globalThis as any).fetch ?? (nodeFetch as any);

export async function POST(req: NextRequest) {
  try {
    const { event, month, day } = await req.json();

    console.log('🔍 API received month/day:', { month, day });
    console.log('🎬 Starting video render for:', event?.urgentTitle);

    if (!event) {
      throw new Error('Missing event in request body.');
    }
    if (!Array.isArray(event.slides) || event.slides.length < 3) {
      throw new Error('Event.slides must be an array of 3+ strings.');
    }

    // Ensure output dir exists
    const videosDir = path.resolve('./public/videos');
    mkdirSync(videosDir, { recursive: true });

    // --- Download & rehost remote videos (Replicate) ---
    const localVideoUrls: string[] = [];
    if (Array.isArray(event.videoUrls) && event.videoUrls.length > 0) {
      console.log(`⬇️ Downloading ${event.videoUrls.length} remote video(s)...`);
      for (let i = 0; i < event.videoUrls.length; i++) {
        const remoteUrl = event.videoUrls[i];
        if (!remoteUrl) continue;
        try {
          const localUrl = await downloadVideo(remoteUrl, event.id, i);
          localVideoUrls.push(localUrl);
          console.log(`✅ Successfully processed video ${i + 1}: ${localUrl}`);
        } catch (error) {
          console.error(`❌ Failed to process video ${i + 1}:`, error);
          // Continue with other videos instead of failing completely
        }
      }
    } else {
      console.log('⚠️ No remote videoUrls provided; will use image fallback.');
    }

    // Build props for the Remotion composition
    const inputProps = {
      urgentTitle: event.urgentTitle,
      urgentDescription: event.urgentDescription,
      slides: event.slides,
      imageUrl: event.imageUrl ?? '',
      videoUrls: localVideoUrls, // 👈 rehosted local paths
      videos: localVideoUrls.map((url, index) => ({  // NEW: Convert to videos format with local URLs
        id: `converted-${index}`,
        url: url, // This is now a LOCAL FILE PATH, not data URL
        isMain: index === 0,
        uploadedAt: new Date().toISOString(),
        fileName: `Converted Video ${index + 1}`,
        fileSize: 0,
        duration: 0
      })),      // NEW: Pass videos metadata
      year: event.year,
      category: event.category,
      month,
      day,
      images:event.images
    };

    console.log('🔍 FINAL inputProps sent to Remotion:', {
      ...inputProps,
      videoUrls: inputProps.videoUrls.map(url => `${url} (${getVideoInfo(url)})`),
    });

    // Bundle the project with force rebuild for video changes
    const bundleLocation = await bundle({
      entryPoint: path.resolve('./remotion/index.tsx'),
      onProgress: (progress) => {
        console.log(`📦 Bundling progress: ${Math.round(progress * 100)}%`);
      },
      // Force rebuild when we have new videos
      ...(localVideoUrls.length > 0 && { force: true })
    });

    // Select composition (must pass inputProps here too!)
    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: 'BreakingNews',
      inputProps,
    });

    console.log('🎬 Composition selected:', {
      id: composition.id,
      width: composition.width,
      height: composition.height,
      fps: composition.fps,
      durationInFrames: composition.durationInFrames,
    });

    // Output file
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const outputPath = path.resolve(
      `./public/videos/breaking-news-${event.id}-${timestamp}.mp4`
    );

    console.log('🎬 Starting render...');
    await renderMedia({
      composition,
      serveUrl: bundleLocation,
      codec: 'h264',
      outputLocation: outputPath,
      inputProps, // ✅ critical!
      // Add these for better video handling
      imageFormat: 'jpeg',
      jpegQuality: 90,
      // Ensure consistent frame rate
      enforceAudioTrack: false,
      muted: false,
      onProgress: ({ progress }) => {
        console.log(`🎞 Render progress: ${Math.round(progress * 100)}%`);
      },
    });

    console.log('✅ Video rendered successfully:', outputPath);

    // Verify the output file
    const stats = fs.statSync(outputPath);
    console.log(`📊 Output file size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);

    // Public URL (served by Next.js /public)
    const videoUrl = `/videos/breaking-news-${event.id}-${timestamp}.mp4`;

    return Response.json({
      success: true,
      videoUrl,
      message: 'Video rendered successfully',
      mediaUsed: {
        imageProvided: Boolean(event.imageUrl),
        remoteVideoCount: event.videoUrls?.length ?? 0,
        localVideoCount: localVideoUrls.length,
        localVideoUrls,
        outputSize: `${(stats.size / 1024 / 1024).toFixed(2)} MB`,
      },
    });
  } catch (error) {
    console.error('❌ Video render error:', error);
    return Response.json(
      {
        error: 'Failed to render video',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * Download a remote video (e.g., from Replicate) and store it under /public/videos.
 * Returns the PUBLIC relative URL (e.g., `/videos/vid-123-0.mp4`) that Remotion can load.
 */
async function downloadVideo(url: string, eventId: string, index: number): Promise<string> {
  console.log(`⬇️ Downloading video: ${url}`);
  const response = await fetchImpl(url);
  if (!response.ok) {
    throw new Error(`Failed to download video: ${url} (${response.status})`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const fileName = `vid-${eventId}-${index}.mp4`;
  const filePath = path.resolve(`./public/videos/${fileName}`);
  fs.writeFileSync(filePath, buffer);

  const encodedPath = filePath.replace('.mp4', '-encoded.mp4');
  
  await new Promise((resolve, reject) => {
    const { spawn } = require('child_process');
    const ffmpeg = spawn('ffmpeg', [
      '-y', // Overwrite output file
      '-i', filePath,
      
      // Video encoding settings for stability
      '-c:v', 'libx264',
      '-preset', 'medium', // Better quality than 'fast'
      '-crf', '18', // Higher quality (lower CRF)
      '-pix_fmt', 'yuv420p',
      
      // Frame rate and timing - CRITICAL for Remotion
      '-r', '30', // Force exactly 30fps
      '-vsync', 'cfr', // Constant frame rate
      '-g', '30', // Keyframe every second
      
      // Audio handling (important even if muted)
      '-c:a', 'aac',
      '-b:a', '128k',
      '-ar', '44100', // Standard sample rate
      
      // Duration control - ensure exactly 10 seconds
      '-t', '10.0',
      
      // Additional stability flags for Remotion
      '-movflags', '+faststart', // Move metadata to beginning
      '-fflags', '+genpts', // Generate timestamps
      '-avoid_negative_ts', 'make_zero', // Avoid negative timestamps
      
      // Color space for consistency
      '-colorspace', 'bt709',
      '-color_primaries', 'bt709',
      '-color_trc', 'bt709',
      
      encodedPath
    ]);

    let errorOutput = '';
    ffmpeg.stderr.on('data', (data: any) => {
      const output = data.toString();
      console.log(`ffmpeg: ${output}`);
      errorOutput += output;
    });
    
    ffmpeg.on('close', (code: number) => {
      if (code === 0) {
        console.log(`✅ Successfully encoded: ${encodedPath}`);
        // Verify the encoded file
        const stats = fs.statSync(encodedPath);
        console.log(`📊 Encoded file size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
        
        // Delete original file to save space
        fs.unlinkSync(filePath);
        resolve(true);
      } else {
        console.error(`❌ FFmpeg failed with code ${code}`);
        console.error(`Error output: ${errorOutput}`);
        reject(new Error(`FFmpeg exited with code ${code}: ${errorOutput}`));
      }
    });
  });

  return `/videos/${path.basename(encodedPath)}`;
}

/**
 * Helper function to get video info for debugging
 */
function getVideoInfo(videoUrl: string): string {
  try {
    const fullPath = path.resolve(`./public${videoUrl}`);
    if (fs.existsSync(fullPath)) {
      const stats = fs.statSync(fullPath);
      return `${(stats.size / 1024 / 1024).toFixed(1)}MB`;
    }
    return 'not found';
  } catch {
    return 'error';
  }
}