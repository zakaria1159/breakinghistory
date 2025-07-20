import { NextRequest } from 'next/server'
import Replicate from 'replicate';

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN!,
});

export async function POST(req: NextRequest) {
  try {
    const { event } = await req.json();

    if (!event || !event.videoPrompts) {
      return Response.json({ error: 'Missing event or video prompts' }, { status: 400 });
    }

    console.log(`🎬 Generating videos for: ${event.urgentTitle}`);

    const videoUrls = await Promise.all(
      event.videoPrompts.map(async (prompt: string, index: number) => {
        console.log(`🎬 Generating video ${index + 1} with prompt: ${prompt}`);

        const output = await replicate.run(
          "bytedance/seedance-1-pro",
          {
            input: {
              prompt: prompt,
              duration: 10,
              aspect_ratio: "9:16",
              resolution: "480p"
            }
          }
        );

        console.log(`🔍 Video ${index + 1} output type:`, typeof output);

        // Extract URL using .url() method like the documentation shows
        const safeOutput = output as any;
        let videoUrl: string = '';

        if (safeOutput && typeof safeOutput.url === 'function') {
          videoUrl = safeOutput.url();
          console.log(`✅ Video ${index + 1} URL from .url():`, videoUrl);
        } else {
          console.error(`❌ Video ${index + 1} - no .url() method found`);
          throw new Error('ByteDance output missing .url() method');
        }

        return videoUrl;

      })
    );

    console.log('✅ All videos generated successfully');

    return Response.json({
      success: true,
      videoUrls,
      message: 'Videos generated successfully'
    });

  } catch (error) {
    console.error('❌ Error generating videos:', error);
    return Response.json({
      error: 'Failed to generate videos',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}