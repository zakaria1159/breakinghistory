// remotion/BreakingNewsTemplate.tsx - Video Integration System - USING LOOPABLE OFFTHREAD VIDEO
import React from 'react';
import {
  OffthreadVideo,
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Img,
  Audio,
  staticFile,
  Video,
} from 'remotion';
// Import our custom LoopableOffthreadVideo component
import { LoopableOffthreadVideo } from './components/LoopableOffthreadVideo';

console.log('🎬 TEMPLATE FILE LOADED');

export interface BreakingNewsProps {
  urgentTitle: string;
  urgentDescription: string;
  slides: string[];
  imageUrl?: string; // Fallback image
  videoUrls?: string[]; // Generated videos from Replicate
  year: number;
  category: string;
  month?: string;
  day?: string;
}

export const BreakingNewsTemplate: React.FC<BreakingNewsProps> = ({
  urgentTitle,
  urgentDescription,
  slides,
  imageUrl,
  videoUrls = [], // Default to empty array
  year,
  category,
  month = 'March',
  day = '15',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Clean timing structure - 30 SECONDS TOTAL
  const introEnd = 2 * fps;      // 0-2s: Intro (2s)
  const titleEnd = 7 * fps;      // 2-7s: Title + Image (5s)
  const slide1End = 14 * fps;    // 7-14s: Slide 1 (7s) 
  const slide2End = 21 * fps;    // 14-21s: Slide 2 (7s)
  const slide3End = 28 * fps;    // 21-28s: Slide 3 (7s)
  const outroEnd = 30 * fps;     // 28-30s: Outro (2s)
  
  // Video timing
  const video1End = 17 * fps;    // Video 1: 7-17s (Slide 1 full + 3s of Slide 2)
  const video2Start = 17 * fps;  // Video 2: 17-27s (4s of Slide 2 + Slide 3 full)
  const video2End = 27 * fps;    // Video 2 ends at 27s

  console.log('🎬 TEMPLATE DEBUG - Props received:', {
    urgentTitle,
    urgentDescription,
    slides: slides?.length,
    imageUrl: imageUrl ? 'Has image' : 'No image',
    videoUrls: videoUrls?.length || 0,
    year,
    category,
    month,
    day
  });
  
  console.log('🎬 TEMPLATE DEBUG - VideoUrls array:', videoUrls);
  console.log('🎬 TEMPLATE DEBUG - Current frame:', frame);

  const getMediaTransform = () => {
    const progress = frame / (30 * fps); // Updated to 30 seconds
    return { 
      scale: interpolate(progress, [0, 1], [1, 1.2], { extrapolateRight: 'clamp' }), 
      translateX: interpolate(progress, [0, 0.5, 1], [0, -20, 10], { extrapolateRight: 'clamp' }), 
      translateY: interpolate(progress, [0, 0.5, 1], [0, -10, 5], { extrapolateRight: 'clamp' }),
      filter: `brightness(${interpolate(progress, [0, 1], [1, 0.9], { extrapolateRight: 'clamp' })}) contrast(${interpolate(progress, [0, 1], [1, 1.1], { extrapolateRight: 'clamp' })})` 
    };
  };

  const mediaStyle = getMediaTransform();

  // Scrolling ticker
  const tickerSpeed = 2;
  const tickerOffset = interpolate(frame, [0, 1], [0, -tickerSpeed], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'extend',
  });

  const newsItems = [
    `URGENT: ${urgentDescription}`,
    `BREAKING: ${urgentDescription}`,
    `DEVELOPING: ${urgentDescription}`,
    `ALERT: ${urgentDescription}`,
    `EXCLUSIVE: ${urgentDescription}`,
    `URGENT: ${urgentDescription}`
  ];

  return (
    <AbsoluteFill>
      {/* GOOGLE FONTS - ANTON */}
      <link href="https://fonts.googleapis.com/css2?family=Anton:wght@400&display=swap" rel="stylesheet" />
      
      {/* BACKGROUND MUSIC */}
      <Audio
        src={staticFile('music/background-music.mp3')}
        volume={0.3}
      />

      {/* BACKGROUND MEDIA - SIMPLE ALWAYS-PRESENT VIDEOS */}
      <AbsoluteFill>
        {/* Image for intro and title (0-7s) */}
        {frame < titleEnd && imageUrl && (
          <Img
            src={imageUrl}
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${mediaStyle.scale}) translateX(${mediaStyle.translateX}px) translateY(${mediaStyle.translateY}px)`,
              filter: mediaStyle.filter,
            }}
          />
        )}
        
        {/* LOOPABLE OFFTHREAD VIDEO APPROACH */}
        
        {/* Video 1: 7-17s */}
        {frame >= titleEnd && frame < video1End && videoUrls[0] && (
          <LoopableOffthreadVideo
            src={staticFile(videoUrls[0].replace(/^\//, ''))}
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
            muted
            loop
          />
        )}

        {/* Video 2: 17-27s */}
        {frame >= video1End && frame < video2End && videoUrls[1] && (
          <LoopableOffthreadVideo
            src={staticFile(videoUrls[1].replace(/^\//, ''))}
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
            muted
            loop
          />
        )}
        
        {/* Fallback to BLACK SCREEN after videos end, or image if no videos */}
        {frame >= video2End && videoUrls.length > 0 && (
          <div
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              backgroundColor: '#000000',
            }}
          />
        )}
        
        {/* Show image only if no videos available */}
        {videoUrls.length === 0 && imageUrl && (
          <Img
            src={imageUrl}
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${mediaStyle.scale}) translateX(${mediaStyle.translateX}px) translateY(${mediaStyle.translateY}px)`,
              filter: mediaStyle.filter,
            }}
          />
        )}
      </AbsoluteFill>

      {/* BREAKING NEWS BAR */}
      <AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: 100,
            background: 'linear-gradient(90deg, #dc2626 0%, #b91c1c 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 20px rgba(0,0,0,0.5)',
          }}
        >
          {/* White circle icon */}
          <div
            style={{
              position: 'absolute',
              left: 30,
              width: 60,
              height: 60,
              background: 'white',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: 35,
                height: 35,
                background: '#df0000',
                borderRadius: '50%',
              }}
            />
          </div>

          <div
            style={{
              fontFamily: 'Anton, Arial Black, sans-serif',
              fontSize: 64,
              fontWeight: 400,
              color: 'white',
              textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
              letterSpacing: '4px',
            }}
          >
            BREAKING NEWS
          </div>

          {/* Yellow animated line */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: `${(frame % 90) / 90 * 100}%`,
              height: '4px',
              background: 'linear-gradient(90deg, #ffff00 0%, #ffffff 100%)',
            }}
          />
        </div>
      </AbsoluteFill>

      {/* DATE DISPLAY - Show only after intro, hide before outro */}
      {frame >= introEnd && frame < slide3End && (
        <AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              top: 120,
              right: 30,
              background: '#dF0000',
              color: 'white',
              padding: '25px 35px',
              textAlign: 'center',
              border: '3px solid rgba(255,255,255,0.3)',
              boxShadow: '0 8px 25px rgba(0,0,0,0.6)',
            }}
          >
            <div
              style={{
                fontFamily: 'Anton, Arial Black, sans-serif',
                fontSize: 62,
                fontWeight: 400,
                color: 'white',
                lineHeight: 1,
                marginBottom: '8px',
                textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
              }}
            >
              {day}
            </div>
            <div
              style={{
                fontFamily: 'Anton, Arial Black, sans-serif',
                fontSize: 34,
                fontWeight: 400,
                color: 'rgba(255,255,255,0.9)',
                lineHeight: 1,
                marginBottom: '4px',
              }}
            >
              {month.toUpperCase()}
            </div>
            <div
              style={{
                fontFamily: 'Anton, Arial Black, sans-serif',
                fontSize: 30,
                fontWeight: 400,
                color: 'rgba(255,255,255,0.8)',
                lineHeight: 1,
              }}
            >
              {year}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* SCROLLING NEWS TICKER - Show only after intro, hide before outro */}
      {frame >= introEnd && frame < slide3End && (
        <AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              bottom: 80,
              left: 0,
              width: '100%',
              height: 70,
              background: 'linear-gradient(90deg, #dc2626 0%, #b91c1c 100%)',
              display: 'flex',
              alignItems: 'center',
              overflow: 'hidden',
              boxShadow: '0 -4px 15px rgba(0,0,0,0.5)',
              border: '2px solid rgba(255,255,255,0.1)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                whiteSpace: 'nowrap',
                transform: `translateX(${tickerOffset}px)`,
              }}
            >
              {newsItems.map((item, index) => (
                <div
                  key={index}
                  style={{
                    fontFamily: 'Anton, Arial Black, sans-serif',
                    fontSize: 32,
                    fontWeight: 400,
                    color: 'white',
                    marginRight: '120px',
                    textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                    letterSpacing: '2px',
                  }}
                >
                  ● {item}...
                </div>
              ))}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* CHANNEL LOGO - Animated from right to center during outro */}
      <AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            bottom: 160, // Lower position - just above the scrolling ticker
            right: 30,
            // Animate FASTER to center during outro with growing size
            transform: frame >= slide3End 
              ? `translateX(${interpolate(
                  frame, 
                  [slide3End, slide3End + 30], // Much faster - only 1 second to reach center
                  [50, -450], // Move further to truly center
                  { extrapolateRight: 'clamp' }
                )}px) scale(${interpolate(
                  frame,
                  [slide3End, slide3End + 30], // Same fast timing for scaling
                  [1, 3], // Grow from normal size to 2x (bigger growth)
                  { extrapolateRight: 'clamp' }
                )})`
              : 'translateX(0px) scale(1)',
            zIndex: 100, // Ensure it's on top of any overlays
          }}
        >
          <Img
            src={staticFile('logo/channel-logo.png')}
            style={{
              width: '150px',
              height: '150px',
              objectFit: 'contain',
              filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.8))', // Stronger shadow
            }}
            onError={() => console.log('Logo failed to load')}
          />
        </div>
      </AbsoluteFill>

      {/* INTRO */}
      {frame < introEnd && (
        <AbsoluteFill>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              background: 'rgba(0,0,0,0.6)',
            }}
          >
            <div
              style={{
                background: '#df0000',
                padding: '50px 80px',
                textAlign: 'center',
                boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
              }}
            >
              <div
                style={{
                  fontFamily: 'Anton, Arial Black, sans-serif',
                  fontSize: 80,
                  fontWeight: 400,
                  color: 'white',
                  letterSpacing: '4px',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                }}
              >
                BREAKING ALERT
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* TITLE SECTION */}
      {frame >= introEnd && frame < titleEnd && (
        <AbsoluteFill>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              padding: '0 40px',
            }}
          >
            <div style={{ textAlign: 'center', maxWidth: '90%' }}>
              {/* Date header */}
              <div
                style={{
                  background: '#df0000',
                  color: 'white',
                  padding: '20px 40px',
                  marginBottom: '30px',
                  fontFamily: 'Anton, Arial Black, sans-serif',
                  fontSize: 48,
                  fontWeight: 400,
                  letterSpacing: '3px',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                  display: 'inline-block',
                  boxShadow: '0 8px 25px rgba(0,0,0,0.4)',
                }}
              >
                {month} {day}, {year}
              </div>
              
              {/* Title text */}
              <div>
                {(() => {
                  const words = urgentTitle.split(' ');
                  const lines: string[] = [];
                  let currentLine = '';
                  
                  words.forEach(word => {
                    if (currentLine.length + word.length > 25) {
                      if (currentLine) lines.push(currentLine.trim());
                      currentLine = word + ' ';
                    } else {
                      currentLine += word + ' ';
                    }
                  });
                  if (currentLine) lines.push(currentLine.trim());
                  
                  return lines.map((line, index) => (
                    <div
                      key={index}
                      style={{
                        background: '#df0000',
                        color: 'white',
                        padding: '25px 50px',
                        margin: '15px 0',
                        fontFamily: 'Anton, Arial Black, sans-serif',
                        fontSize: 72,
                        fontWeight: 400,
                        letterSpacing: '3px',
                        textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                        display: 'block',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
                      }}
                    >
                      {line}
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* SLIDES - Updated timing for 30 seconds */}
      {frame >= titleEnd && frame < slide1End && (
        <MassiveTextSlide
          slideText={slides[0]}
          frame={frame}
          startFrame={titleEnd}
          endFrame={slide1End}
          slideNumber={1}
        />
      )}

      {frame >= slide1End && frame < slide2End && (
        <MassiveTextSlide
          slideText={slides[1]}
          frame={frame}
          startFrame={slide1End}
          endFrame={slide2End}
          slideNumber={2}
        />
      )}

      {frame >= slide2End && frame < slide3End && (
        <MassiveTextSlide
          slideText={slides[2]}
          frame={frame}
          startFrame={slide2End}
          endFrame={slide3End}
          slideNumber={3}
        />
      )}

      {/* OUTRO - 28s to end */}
      {frame >= slide3End && (
        <AbsoluteFill>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              background: 'rgba(0,0,0,0.7)',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  background: '#df0000',
                  color: 'white',
                  padding: '40px 70px',
                  marginBottom: '30px',
                  fontFamily: 'Anton, Arial Black, sans-serif',
                  fontSize: 70,
                  fontWeight: 400,
                  letterSpacing: '4px',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                  boxShadow: '0 15px 40px rgba(0,0,0,0.5)',
                }}
              >
                SUBSCRIBE FOR MORE
                <br />
                BREAKING REPORTS 
                <br />
                FROM THE PAST.
              </div>
              <div
                style={{
                  background: 'rgba(0,0,0,0.8)',
                  color: 'white',
                  padding: '20px 40px',
                  borderRadius: '8px',
                  fontFamily: 'Anton, Arial Black, sans-serif',
                  fontSize: 40,
                  fontWeight: 400,
                  letterSpacing: '3px',
                }}
              >
                @BREAKING_HISTORY_NEWS
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* BOTTOM BAR - Show only after intro, hide before outro */}
      {frame >= introEnd && frame < slide3End && (
        <AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: '100%',
              height: 80,
              background: 'linear-gradient(90deg, rgba(0,0,0,0.9) 0%, rgba(220,38,38,0.9) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 30px',
            }}
          >
            <div
              style={{
                fontFamily: 'Anton, Arial Black, sans-serif',
                fontSize: 28,
                fontWeight: 400,
                color: 'white',
                maxWidth: '75%',
                textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                letterSpacing: '1px',
              }}
            >
              URGENT: {urgentDescription.length > 60 
                ? urgentDescription.substring(0, 60) + '...' 
                : urgentDescription}
            </div>
            <div
              style={{
                background: '#dc2626',
                color: 'white',
                padding: '12px 24px',
                borderRadius: '6px',
                fontFamily: 'Anton, Arial Black, sans-serif',
                fontSize: 22,
                fontWeight: 400,
                textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
                letterSpacing: '1px',
              }}
            >
              {category.toUpperCase()}
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// Text slide component (unchanged)
const MassiveTextSlide: React.FC<{
  slideText: string;
  frame: number;
  startFrame: number;
  endFrame: number;
  slideNumber: number;
}> = ({ slideText, frame, startFrame, endFrame, slideNumber }) => {
  
  const fadeInDuration = 20;
  const fadeOutDuration = 20;
  
  let opacity = 1;
  if (frame < startFrame + fadeInDuration) {
    opacity = interpolate(frame, [startFrame, startFrame + fadeInDuration], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame > endFrame - fadeOutDuration) {
    opacity = interpolate(frame, [endFrame - fadeOutDuration, endFrame], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  const words = slideText.split(' ');
  const lines: string[] = [];
  let currentLine = '';
  
  words.forEach(word => {
    if (currentLine.length + word.length > 28) {
      if (currentLine) lines.push(currentLine.trim());
      currentLine = word + ' ';
    } else {
      currentLine += word + ' ';
    }
  });
  if (currentLine) lines.push(currentLine.trim());

  return (
    <AbsoluteFill>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          padding: '0 40px',
          opacity: opacity,
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: '90%' }}>
          {lines.map((line, index) => (
            <div
              key={index}
              style={{
                background: '#dF0000',
                color: 'white',
                padding: '30px 50px',
                marginBottom: '25px',
                fontFamily: 'Anton, Arial Black, sans-serif',
                fontSize: 70,
                fontWeight: 400,
                letterSpacing: '3px',
                textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                boxShadow: '0 12px 35px rgba(0,0,0,0.5)',
                display: 'block',
              }}
            >
              {line}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};