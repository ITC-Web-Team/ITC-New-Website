import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT_DISPLAY, LIVE_GRAD } from '../theme';
import { EASE, bezier, mix, ramp } from '../lib/Polish';
import { springAt } from '../lib/spring';

// The live logos (11 clubs, 15 tech teams, competition teams), fetched from tech-iitb.org's API.
// They burst out of the centre on beats 1–4 in four waves and land on a 5-column wall (deal-in timing),
// the wall pulses on b5/b6, then the whole wall rushes at camera on the last beat.
const N = 27, COLS = 5, TILE = 150, GAP = 20;
const FLY = bezier(0.2, 0.9, 0.25, 1);
const hash = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const LogoBurst: React.FC<{ dur: number; beat: (n: number) => number }> = ({ dur, beat }) => {
  const f = useCurrentFrame();
  const rows = Math.ceil(N / COLS);
  const gh = rows * TILE + (rows - 1) * GAP;
  const y0 = 1080 - gh / 2 + 30;
  const pulse = (at: number) => { const t = f - at; return t >= 0 && t < 10 ? Math.sin((t / 10) * Math.PI) * 0.06 : 0; };
  const wallScale = 1 + pulse(beat(5)) + pulse(beat(6));
  const rushT = ramp(f, beat(7), dur - beat(7), EASE.exit);
  const t1 = ramp(f, 0, 8, EASE.snappy), t2 = ramp(f, beat(4), 8, EASE.snappy);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 45% at 50% 58%, rgba(124,58,237,0.32), transparent 70%)', opacity: ramp(f, 0, 10, EASE.out) }} />
      <AbsoluteFill style={{ transform: `scale(${wallScale * mix(1, 4, rushT)})`, transformOrigin: '50% 58%', opacity: 1 - ramp(f, dur - 5, 5, EASE.linear) }}>
        {Array.from({ length: N }, (_, i) => {
          const wave = Math.floor(i / 7);
          const at = beat(1 + wave) + (i % 7) * 1.2;
          const t = ramp(f, at, 10, FLY);
          if (f < at) return null;
          const settle = springAt(f, at + 8, { damping: 11, stiffness: 220 });
          const col = i % COLS, row = Math.floor(i / COLS);
          const inRow = row === rows - 1 ? N - row * COLS : COLS;
          const tx = (1080 - (inRow * TILE + (inRow - 1) * GAP)) / 2 + col * (TILE + GAP), ty = y0 + row * (TILE + GAP);
          const ang = hash(i) * Math.PI * 2;
          const sx = 540 - TILE / 2 + Math.cos(ang) * 120, sy = 1080 - TILE / 2 + Math.sin(ang) * 120;
          const rot = mix((hash(i + 9) - 0.5) * 80, 0, t);
          return (
            <div key={i} style={{ position: 'absolute', left: mix(sx, tx, t), top: mix(sy, ty, t), width: TILE, height: TILE, borderRadius: 26, overflow: 'hidden',
              transform: `rotate(${rot}deg) scale(${mix(0.2, 1, t) * (0.94 + 0.06 * settle)})`, background: '#0d0a1a',
              border: '2px solid rgba(196,181,253,0.35)', boxShadow: '0 0 30px rgba(139,92,246,0.35), 0 20px 40px -10px #000' }}>
              <Img src={staticFile(`logos/${String(i).padStart(2, '0')}.png`)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>
          );
        })}
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 116, lineHeight: 0.98, letterSpacing: '-0.045em', color: '#fff', opacity: 1 - rushT }}>
        <div style={{ opacity: t1, transform: `scale(${mix(1.4, 1, t1)})` }}>Every club.</div>
        <div style={{ opacity: ramp(f, beat(2), 8, EASE.snappy), transform: `scale(${mix(1.4, 1, ramp(f, beat(2), 8, EASE.snappy))})` }}>Every team.</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1660, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 104, letterSpacing: '-0.04em', opacity: t2 * (1 - rushT), transform: `scale(${mix(1.4, 1, t2)})` }}>
        <span style={{ backgroundImage: LIVE_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>One home.</span>
      </div>
    </AbsoluteFill>
  );
};
