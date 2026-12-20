import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from 'remotion';
import { C } from './theme';
import { FPS, MUSIC_OFFSET_SEC, TOTAL, beatF, shotFrames } from './timeline';
import { Boot } from './scenes/Boot';
import { Live, LEAD_LIVE } from './scenes/Live';
import { Hero } from './scenes/Hero';
import { Outro } from './scenes/Outro';
import { ClubsRush } from './scenes/ClubsRush';
import { LogoBurst } from './scenes/LogoBurst';
import { Events } from './scenes/Events';
import { Hype } from './scenes/Hype';
import { Wall } from './scenes/Wall';
import { existsSync } from './exists';
import { BG } from './assets';

export type ReelProps = { bgm: boolean };
const beat = (n: number) => beatF(n);

export const Reel: React.FC<ReelProps> = ({ bgm }) => {
  const s = shotFrames;
  const live = s('live');
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Sequence {...s('boot')} durationInFrames={s('boot').durationInFrames + 2}><Boot dur={s('boot').durationInFrames} portrait={!!existsSync.intro_v} /></Sequence>
      <Sequence from={live.from - LEAD_LIVE} durationInFrames={live.durationInFrames + LEAD_LIVE}><Live dur={live.durationInFrames + LEAD_LIVE} beat={beat} /></Sequence>
      <Sequence {...s('hero')}><Hero dur={s('hero').durationInFrames} beat={beat} /></Sequence>
      <Sequence {...s('clubs')}><ClubsRush dur={s('clubs').durationInFrames} beat={beat} /></Sequence>
      <Sequence {...s('logos')}><LogoBurst dur={s('logos').durationInFrames} beat={beat} /></Sequence>
      <Sequence {...s('events')}><Events dur={s('events').durationInFrames} beat={beat} bg={BG.events} /></Sequence>
      <Sequence {...s('hype')}><Hype dur={s('hype').durationInFrames} beat={beat} /></Sequence>
      <Sequence {...s('wall')}><Wall dur={s('wall').durationInFrames} beat={beat} /></Sequence>
      <Sequence {...s('outro')}><Outro dur={s('outro').durationInFrames} beat={beat} /></Sequence>
      {bgm && (
        <Audio
          src={staticFile('audio/bgm-tech-house.mp3')}
          startFrom={Math.round(MUSIC_OFFSET_SEC * FPS)}
          volume={(f) => 0.5 * interpolate(f, [0, 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * Math.pow(interpolate(f, [TOTAL - 50, TOTAL - 2], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), 2)}
        />
      )}
    </AbsoluteFill>
  );
};
