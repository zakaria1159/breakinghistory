// remotion/index.tsx
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { BreakingNewsTemplate } from './BreakingNewsTemplate';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BreakingNews"
        component={BreakingNewsTemplate as React.FC<any>}
        durationInFrames={905} // 30 seconds at 30fps
        fps={30}
        width={1080}
        height={1920}
        // Remove defaultProps completely - let the render API provide all props
      />
    </>
  );
};

// This is required for Remotion to work
registerRoot(RemotionRoot);