import React, { useState, useRef, useEffect } from 'react';
import { Play, Download, RefreshCw } from 'lucide-react';

interface FullEvent {
    id: string;
    title: string;
    year: number;
    category: 'War' | 'Crime' | 'Culture' | 'Science' | 'Politics' | 'Other';
    description: string;
    urgentTitle: string;
    urgentDescription: string;
    slides: string[];
    videoPrompts: string[];
    imageUrl?: string;
    imagePrompt?: string;
    completedShort: boolean;
    generatedAt: string;
  }


interface VideoTemplateGeneratorProps {
    event?: FullEvent | null;
  }

  const VideoTemplateGenerator = ({ event }: VideoTemplateGeneratorProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  
  // Sample event data (in real app, this would come from your generated events)
  const sampleEvent = {
    urgentTitle: "Breaking: Caesar Assassinated in Roman Senate",
    urgentDescription: "URGENT: Reports confirm Julius Caesar has been stabbed multiple times in the Roman Senate. Officials report chaos as senators flee the scene.",
    slides: [
      "Julius Caesar was attacked by a group of 60 senators during today's Senate meeting on the Ides of March",
      "The dictator has died from 23 stab wounds, with senators claiming they are defending the Roman Republic",
      "Panic spreads through Rome as citizens learn of the assassination, with many fearing civil unrest"
    ],
    imageUrl: "https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=400&h=700&fit=crop",
    year: 44,
    category: "Politics"
  };

  const CANVAS_WIDTH = 1080;
  const CANVAS_HEIGHT = 1920; // 9:16 aspect ratio for shorts
  const FPS = 30;
  const TOTAL_DURATION = 15; // 15 seconds
  const TOTAL_FRAMES = FPS * TOTAL_DURATION;

  const drawFrame = (frameNumber: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
  
    // Use passed event or sample data
    const eventData = (event && event.urgentTitle) ? event : sampleEvent;
  
    // Clear canvas with dark gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#0F172A');
    gradient.addColorStop(1, '#1E293B');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  
    const timeInSeconds = frameNumber / FPS;
    
    // Modern top bar with blur effect
    const topBarGradient = ctx.createLinearGradient(0, 0, 0, 120);
    topBarGradient.addColorStop(0, 'rgba(239, 68, 68, 0.95)');
    topBarGradient.addColorStop(1, 'rgba(239, 68, 68, 0.7)');
    ctx.fillStyle = topBarGradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, 120);
  
    // Animated breaking text with modern font
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 60px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    
    // Add text shadow for modern look
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.shadowBlur = 4;
    
    // Pulsing effect for BREAKING
    const pulseScale = 1 + Math.sin(frameNumber * 0.3) * 0.1;
    ctx.save();
    ctx.scale(pulseScale, pulseScale);
    ctx.fillText('🚨 BREAKING', CANVAS_WIDTH / (2 * pulseScale), 75 / pulseScale);
    ctx.restore();
    
    // Reset shadow
    ctx.shadowColor = 'transparent';
  
    if (timeInSeconds < 2) {
      // Intro with zoom and particle effect
      const zoomScale = 1 + (timeInSeconds * 0.5);
      ctx.save();
      ctx.scale(zoomScale, zoomScale);
      
      // Modern typography
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 48px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.textAlign = 'center';
      
      // Glowing text effect
      ctx.shadowColor = '#EF4444';
      ctx.shadowBlur = 20;
      ctx.fillText('HISTORICAL ALERT', CANVAS_WIDTH / (2 * zoomScale), CANVAS_HEIGHT / (2 * zoomScale));
      ctx.shadowColor = 'transparent';
      
      ctx.restore();
      
      // Add particles for modern feel
      drawParticles(ctx, frameNumber);
      
    } else if (timeInSeconds < 5) {
      // Title with modern card overlay
      drawImageWithOverlay(ctx, eventData);
      
    } else if (timeInSeconds < 8) {
      // Slide 1 with modern styling
      drawModernSlide(ctx, eventData.slides[0], 1);
      
    } else if (timeInSeconds < 11) {
      // Slide 2 with modern styling
      drawModernSlide(ctx, eventData.slides[1], 2);
      
    } else if (timeInSeconds < 14) {
      // Slide 3 with modern styling
      drawModernSlide(ctx, eventData.slides[2], 3);
      
    } else {
      // Modern outro with call to action
      drawModernOutro(ctx, eventData);
    }
  
    // Modern bottom overlay
    drawModernBottomOverlay(ctx, eventData);
  };

  const drawParticles = (ctx: CanvasRenderingContext2D, frameNumber: number) => {
    ctx.fillStyle = '#EF4444';
    for (let i = 0; i < 20; i++) {
      const x = (Math.sin(frameNumber * 0.1 + i) * 200) + CANVAS_WIDTH / 2;
      const y = (Math.cos(frameNumber * 0.15 + i) * 300) + CANVAS_HEIGHT / 2;
      const size = Math.abs(Math.sin(frameNumber * 0.2 + i) * 3) + 2; // Add Math.abs() to prevent negative
      
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  
  const drawImageWithOverlay = (ctx: CanvasRenderingContext2D, eventData: any) => {
    // Modern card overlay
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(40, 200, CANVAS_WIDTH - 80, 600);
    
    // Title with modern styling
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 44px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(eventData.urgentTitle, CANVAS_WIDTH / 2, 400);
    
    // Modern year badge
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(CANVAS_WIDTH / 2 - 100, 500, 200, 60);
    
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(`${eventData.year}`, CANVAS_WIDTH / 2, 540);
  };
  
  const drawModernSlide = (ctx: CanvasRenderingContext2D, slideText: string, slideNumber: number) => {
    // Dark overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 120, CANVAS_WIDTH, CANVAS_HEIGHT - 240);
    
    // Modern slide indicator
    ctx.fillStyle = '#8B5CF6';
    ctx.fillRect(60, 200, 80, 80);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 40px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${slideNumber}`, 100, 250);
  
    // Modern slide content
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '38px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(slideText, 60, 400);
    
    // Add emoji
    ctx.font = '60px sans-serif';
    ctx.textAlign = 'right';
    const emoji = slideNumber === 1 ? '⚡' : slideNumber === 2 ? '🔥' : '💥';
    ctx.fillText(emoji, CANVAS_WIDTH - 60, 280);
  };
  
  const drawModernOutro = (ctx: CanvasRenderingContext2D, eventData: any) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 50px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOLLOW FOR MORE', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 100);
    
    ctx.font = 'bold 36px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('BREAKING HISTORY', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 50);
    
    // Category badge
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(CANVAS_WIDTH / 2 - 150, CANVAS_HEIGHT / 2 + 50, 300, 80);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(`${eventData.category.toUpperCase()}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 100);
  };
  
  const drawModernBottomOverlay = (ctx: CanvasRenderingContext2D, eventData: any) => {
    // Modern bottom bar
    const bottomGradient = ctx.createLinearGradient(0, CANVAS_HEIGHT - 120, 0, CANVAS_HEIGHT);
    bottomGradient.addColorStop(0, 'rgba(0, 0, 0, 0.8)');
    bottomGradient.addColorStop(1, 'rgba(0, 0, 0, 0.95)');
    ctx.fillStyle = bottomGradient;
    ctx.fillRect(0, CANVAS_HEIGHT - 120, CANVAS_WIDTH, 120);
    
    // Description text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(eventData.urgentDescription, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 60);
    
    // Social icons
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('❤️ 💬 📤', CANVAS_WIDTH - 40, CANVAS_HEIGHT - 20);
  };

  const drawSlide = (ctx: CanvasRenderingContext2D, slideText: string, slideNumber: number, phaseTime: number) => {
    // Slide indicator
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(50, 200, 150, 80);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`${slideNumber}`, 125, 250);

    // Slide content with word wrap
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '42px Arial';
    ctx.textAlign = 'left';
    
    const words = slideText.split(' ');
    let line = '';
    let y = 350;
    const maxWidth = CANVAS_WIDTH - 100;
    
    words.forEach((word) => {
      const testLine = line + word + ' ';
      const metrics = ctx.measureText(testLine);
      
      if (metrics.width > maxWidth && line !== '') {
        ctx.fillText(line, 50, y);
        line = word + ' ';
        y += 60;
      } else {
        line = testLine;
      }
    });
    ctx.fillText(line, 50, y);
  };

  const generateVideo = async () => {
    setIsGenerating(true);
    setVideoBlob(null);
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Create video using MediaRecorder API
    const stream = canvas.captureStream(FPS);
    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'video/webm; codecs=vp8',
      videoBitsPerSecond: 2500000
    });

    const chunks: Blob[] = [];
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      setVideoBlob(blob);
      setIsGenerating(false);
    };

    mediaRecorder.start();

    // Animate through all frames
    for (let frame = 0; frame < TOTAL_FRAMES; frame++) {
      drawFrame(frame);
      setCurrentFrame(frame);
      
      // Wait for next frame
      await new Promise(resolve => setTimeout(resolve, 1000 / FPS));
    }

    mediaRecorder.stop();
  };

  const downloadVideo = () => {
    if (!videoBlob) return;
    
    const url = URL.createObjectURL(videoBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `breaking-news-${sampleEvent.year}-${Date.now()}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Initialize canvas
  useEffect(() => {
    drawFrame(0);
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold mb-6 text-center">Breaking News Video Generator</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Canvas Preview */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Video Preview</h2>
            <div className="relative bg-black rounded-lg overflow-hidden">
              <canvas
                ref={canvasRef}
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                className="w-full h-auto max-h-96"
              />
              {isGenerating && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                  <div className="text-white text-center">
                    <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
                    <p>Generating Video...</p>
                    <p className="text-sm">Frame {currentFrame}/{TOTAL_FRAMES}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Event Data */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Event Details</h2>
            <div className="bg-gray-50 p-4 rounded-lg space-y-3">
              <div>
                <strong>Title:</strong>
                <p className="text-sm text-gray-700">{sampleEvent.urgentTitle}</p>
              </div>
              <div>
                <strong>Description:</strong>
                <p className="text-sm text-gray-700">{sampleEvent.urgentDescription}</p>
              </div>
              <div>
                <strong>Year:</strong> {sampleEvent.year}
              </div>
              <div>
                <strong>Category:</strong> {sampleEvent.category}
              </div>
              <div>
                <strong>Slides:</strong>
                <ol className="list-decimal list-inside text-sm text-gray-700 space-y-1">
                  {sampleEvent.slides.map((slide, index) => (
                    <li key={index}>{slide}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-4 mt-6">
          <button
            onClick={generateVideo}
            disabled={isGenerating}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isGenerating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
            Generate Video
          </button>
          
          {videoBlob && (
            <button
              onClick={downloadVideo}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Download className="w-5 h-5" />
              Download Video
            </button>
          )}
        </div>

        <div className="mt-6 text-sm text-gray-600">
          <p><strong>Template Features:</strong></p>
          <ul className="list-disc list-inside space-y-1">
            <li>9:16 aspect ratio perfect for YouTube Shorts</li>
            <li>Breaking news style with red alerts</li>
            <li>Animated news ticker at bottom</li>
            <li>3-slide progression showing event details</li>
            <li>Professional news broadcast aesthetic</li>
            <li>15-second duration optimized for short attention spans</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default VideoTemplateGenerator;