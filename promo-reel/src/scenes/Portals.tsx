import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT_DISPLAY, LIVE_GRAD } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';
import { springAt } from '../lib/spring';

// S11 — Portals + work reports: real cards fan out like a hand of cards (one move, beat-locked), then the
// line lands. Short breather before the outro.
const CARDS = ['portal_0', 'portal_1', 'report_0', 'portal_2', 'portal_4'];
export const Portals: React.FC<{ dur: number; beat: (n: number) => number }> = ({ dur, beat }) => {
  const f = useCurrentFrame();
  const exit = ramp(f, dur - 8, 8, EASE.exit);
  const W = 470;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 40% at 50% 62%, rgba(124,58,237,0.22), transparent 70%)' }} />
      <AbsoluteFill style={{ opacity: 1 - exit, transform: `translateY(${-80 * exit}px)` }}>
        <div style={{ position: 'absolute', left: 80, top: 170, fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 100, lineHeight: 1.02, letterSpacing: '-0.04em', color: '#fff' }}>
          <div style={{ opacity: ramp(f, 0, 12, EASE.out) }}>Portals.</div>
          <div style={{ opacity: ramp(f, beat(1), 12, EASE.out) }}>Work reports.</div>
          <div style={{ opacity: ramp(f, beat(2), 12, EASE.out) }}><span style={{ backgroundImage: LIVE_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>All in one place.</span></div>
        </div>
        {CARDS.map((c, i) => {
          const t = springAt(f, 2 + i * 3, { damping: 15, stiffness: 150 });
          const ang = (i - (CARDS.length - 1) / 2) * 11;
          const H = c.startsWith('report') ? W * 335.1 / 386.7 : W * 457.4 / 386.7;
          return (
            <div key={c} style={{ position: 'absolute', left: 540 - W / 2, top: 1180 - H / 2, width: W, height: H, transformOrigin: '50% 160%', transform: `translateY(${mix(900, 0, t)}px) rotate(${mix(0, ang, t)}deg)`, zIndex: i === 2 ? 10 : i, borderRadius: 20, boxShadow: '0 30px 80px -20px #000, 0 0 30px rgba(124,58,237,0.3)' }}>
              <Img src={staticFile(`stills/${c}.png`)} style={{ width: '100%', height: '100%', borderRadius: 20, display: 'block' }} />
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
