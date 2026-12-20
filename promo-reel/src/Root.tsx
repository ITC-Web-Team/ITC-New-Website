import React from 'react';
import { Composition } from 'remotion';
import { Reel, ReelProps } from './Reel';
import { TOTAL } from './timeline';

export const Root: React.FC = () => (
  <Composition
    id="ItcReel"
    component={Reel}
    durationInFrames={TOTAL}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ bgm: true } as ReelProps}
  />
);
