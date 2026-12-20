import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { FrameSeq } from '../components';
import { C, FONT_DISPLAY, LIVE_GRAD } from '../theme';
import { EASE, bezier, mix, ramp } from '../lib/Polish';

// S8 — Recent achievements (real cards from the home page). research-card-stack-scroll adapted to the beat:
// one card per beat flies in along the lower-right axis and lands on the stack with a 1f compression;
// only the top card is fully sharp, cards underneath step back and dim.
const IN = bezier(0.16, 1, 0.3, 1);
export const Wins: React.FC<{ dur: number; beat: (n: number) => number; cards: { src: string; aspect: number }[]; bg?: string }> = ({ dur, beat, cards, bg }) => {
  const f = useCurrentFrame();
  const W = 900;
  const exit = ramp(f, dur - 8, 8, EASE.exit);
  const first = beat(2);
  const every = beat(1.5);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      {bg && <AbsoluteFill style={{ opacity: 0.6 }}><FrameSeq name={bg} count={120} loop /></AbsoluteFill>}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(3,3,3,0.9) 0%, rgba(3,3,3,0.2) 35%, rgba(3,3,3,0.2) 75%, rgba(3,3,3,0.9) 100%)' }} />
      <AbsoluteFill style={{ opacity: 1 - exit, transform: `scale(${1 + exit * 0.08})` }}>
        <div style={{ position: 'absolute', left: 80, top: 170, fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 112, lineHeight: 1.0, letterSpacing: '-0.04em', color: '#fff' }}>
          <div style={{ opacity: ramp(f, 0, 14, EASE.out), transform: `translateY(${mix(40, 0, ramp(f, 0, 16, EASE.snappy))}px)` }}>Champions,</div>
          <div style={{ opacity: ramp(f, 6, 14, EASE.out), transform: `translateY(${mix(40, 0, ramp(f, 6, 16, EASE.snappy))}px)` }}>
            <span style={{ backgroundImage: LIVE_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>worldwide.</span>
          </div>
        </div>
        {cards.map((c, i) => {
          const at = first + i * every;
          if (f < at - 1) return null;
          const t = ramp(f, at, 12, IN);
          const above = Math.max(0, Math.min(cards.length - 1, Math.floor((f - first) / every)) - i); // cards stacked on top of this one
          const depth = Math.min(4, above + (1 - ramp(f, at + every, 10, EASE.out)) * 0 );
          const sink = ramp(f, at + every, 10, EASE.out) + Math.max(0, above - 1);
          const H = W / c.aspect;
          const press = f >= at + 12 && f < at + 13 ? 0.985 : 1;
          return (
            <div key={i} style={{ position: 'absolute', left: (1080 - W) / 2, top: 1120 - H / 2, width: W, height: H,
              transform: `translate(${mix(700, 0, t)}px, ${mix(900, 0, t) - sink * 46}px) rotate(${mix(14, 0, t)}deg) scale(${(1 - sink * 0.05) * press})`,
              opacity: above > 3 ? 0 : 1, filter: sink > 0.05 ? `brightness(${1 - Math.min(0.6, sink * 0.25)}) blur(${Math.min(4, sink * 1.6)}px)` : undefined,
              zIndex: i, borderRadius: 18, boxShadow: '0 40px 90px -20px rgba(0,0,0,0.9), 0 0 40px rgba(124,58,237,0.25)' }}>
              <Img src={staticFile(c.src)} style={{ width: '100%', height: '100%', borderRadius: 18, display: 'block' }} />
              <span style={{ display: 'none' }}>{depth}</span>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
