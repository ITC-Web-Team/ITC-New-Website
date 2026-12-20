import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FrameSeq, NeonRings } from '../components';
import { C, FONT_DISPLAY } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';

// Real 3D scenes from every page of tech-iitb.org (portrait captures, DOM hidden), cut every 2 beats with a
// zoom punch, under kinetic type that builds one word per beat and clears at each phrase.
const BGS: { name: string; count: number }[] = [
  { name: 'tech_v', count: 120 }, { name: 'events_v', count: 150 }, { name: 'hof_v', count: 150 },
  { name: 'about', count: 120 }, { name: 'team_v', count: 120 }, { name: 'ach_v', count: 120 },
];
// [beat, word, line] — a phrase is the run of words sharing a start beat group
const PHRASES: { at: number; words: string[] }[] = [
  { at: 0, words: ['REAL', '3D.'] },
  { at: 3, words: ['ON', 'EVERY', 'PAGE.'] },
  { at: 7, words: ['NOTHING', 'TO', 'INSTALL.'] },
  { at: 11, words: ['JUST', 'OPEN', 'THE', 'LINK.'] },
  { at: 16, words: ['ALL', 'NEW.'] },
  { at: 19, words: ['ALL', 'YOURS.'] },
];

export const Hype: React.FC<{ dur: number; beat: (n: number) => number }> = ({ dur, beat }) => {
  const f = useCurrentFrame();
  const seg = Math.min(11, Math.floor(f / beat(2)));
  const bg = BGS[seg % BGS.length];
  const since = f - beat(2 * seg);
  const punch = mix(1.18, 1, ramp(since, 0, 9, EASE.snappy)) * (1 + 0.05 * (since / beat(2)));
  const flash = since < 3 ? [0.2, 0.08, 0.02][since] : 0;
  let ph = 0;
  PHRASES.forEach((p, i) => { if (f >= beat(p.at)) ph = i; });
  const P = PHRASES[ph];
  const nextAt = ph + 1 < PHRASES.length ? beat(PHRASES[ph + 1].at) : dur;
  const clear = ramp(f, nextAt - 4, 4, EASE.exit);
  const last = ph === PHRASES.length - 1;
  const exit = ramp(f, dur - 6, 6, EASE.exit);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden', opacity: 1 - exit }}>
      <AbsoluteFill style={{ transform: `scale(${punch})`, filter: 'saturate(1.45) brightness(1.1)' }}>
        <FrameSeq name={bg.name} count={bg.count} loop start={seg * 9} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(3,3,3,0.55) 0%, rgba(3,3,3,0.2) 70%, rgba(3,3,3,0) 100%)' }} />
      {last && <NeonRings id="hype" cx={540} cy={1000} rx={640} ry={260} rot={-18} draw={ramp(f, beat(19), beat(2), EASE.out)} spin={f / 600} />}
      <div style={{ position: 'absolute', left: 70, right: 70, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: 1 - clear, transform: `scale(${1 + clear * 0.15})` }}>
        {P.words.map((w, i) => {
          const at = beat(P.at + i);
          if (f < at) return null;
          const t = ramp(f, at, 7, EASE.snappy);
          const fs = w.length > 6 ? 170 : 230;
          const grad = i === P.words.length - 1;
          return (
            <div key={i} style={{ fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: fs, lineHeight: 0.92, letterSpacing: '-0.05em', color: '#fff', opacity: t,
              transform: `scale(${mix(1.7, 1, t)})`, transformOrigin: '0% 50%', filter: t < 0.98 ? `blur(${(1 - t) * 14}px)` : undefined, textShadow: '0 6px 30px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.5)' }}>
              {grad ? <span style={{ color: '#b9a5ff', textShadow: '0 0 40px rgba(139,92,246,0.7), 0 6px 30px rgba(0,0,0,0.85)' }}>{w}</span>: w}
            </div>
          );
        })}
      </div>
      {flash > 0 && <AbsoluteFill style={{ background: '#c4b5fd', opacity: flash, mixBlendMode: 'screen' }} />}
    </AbsoluteFill>
  );
};
