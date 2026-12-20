import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from 'remotion';
import { C } from './theme';
import { FPS, MUSIC_OFFSET_SEC, TOTAL, beatF, shotFrames } from './timeline';
import { Boot } from './scenes/Boot';
import { Live, LEAD_LIVE } from './scenes/Live';
import { Hero } from './scenes/Hero';
import { Outro } from './scenes/Outro';
import { Placeholder } from './scenes/Placeholder';
import { About } from './scenes/About';
import { Clubs } from './scenes/Clubs';
import { Family } from './scenes/Family';
import { Wins } from './scenes/Wins';
import { Hof } from './scenes/Hof';
import { Events } from './scenes/Events';
import { Team } from './scenes/Team';
import { Portals } from './scenes/Portals';
import { existsSync } from './exists';
import { CLUB_FRAMES, ACH_CARDS, HOF_CARD, BG, GOJO } from './assets';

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
      <Sequence {...s('about')}><About dur={s('about').durationInFrames} beat={beat} bg={BG.about} /></Sequence>
      <Sequence {...s('clubs')}><Clubs dur={s('clubs').durationInFrames} beat={beat} clubs={CLUB_FRAMES} /></Sequence>
      <Sequence {...s('family')}><Family dur={s('family').durationInFrames} beat={beat} tiles={26} clubs={11} tileAspect={139.5 / 165.5} bg={BG.tech} /></Sequence>
      <Sequence {...s('wins')}><Wins dur={s('wins').durationInFrames} beat={beat} cards={ACH_CARDS} bg={BG.ach} /></Sequence>
      <Sequence {...s('hof')}><Hof dur={s('hof').durationInFrames} beat={beat} card={HOF_CARD} bg={BG.hof} /></Sequence>
      <Sequence {...s('events')}><Events dur={s('events').durationInFrames} beat={beat} bg={BG.events} /></Sequence>
      <Sequence {...s('team')}>{BG.gojo ? <Team dur={s('team').durationInFrames} beat={beat} bg={BG.team} region={GOJO.region} scale={GOJO.scale} count={GOJO.count} /> : <Placeholder label="team" />}</Sequence>
      <Sequence {...s('portals')}><Portals dur={s('portals').durationInFrames} beat={beat} /></Sequence>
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
