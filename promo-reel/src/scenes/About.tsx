import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Crop, FrameSeq } from '../components';
import { C } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';
import { springAt } from '../lib/spring';

// S4 — the About card from the home page (2x still). The text panel lands first, then the four stat cells
// are cut out of the same card and pop in on consecutive beats (score-slam's secondary "digit landing").
const SRC = 'stills/about_view.png';
const IW = 1920, IH = 1080; // 1x page coords of the 2x still
const CELLS = [
  { x: 1000, y: 326 }, { x: 1266, y: 326 }, { x: 1000, y: 540 }, { x: 1266, y: 540 },
];
export const About: React.FC<{ dur: number; beat: (n: number) => number; bg?: string }> = ({ dur, beat, bg }) => {
  const f = useCurrentFrame();
  const panel = springAt(f, 0, { damping: 16, stiffness: 160 });
  const exit = ramp(f, dur - 8, 8, EASE.exit);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      {bg && <AbsoluteFill style={{ opacity: 0.55 }}><FrameSeq name={bg} count={120} loop /></AbsoluteFill>}
      <AbsoluteFill style={{ opacity: 1 - exit, transform: `translateY(${-120 * exit}px)` }}>
        <div style={{ position: 'absolute', left: 40, top: 230, transform: `translateY(${mix(900, 0, panel)}px) rotate(${mix(-6, 0, panel)}deg)` }}>
          <Crop src={SRC} imgW={IW} imgH={IH} x={384} y={326} w={616} h={428} width={1000} radius={28}
            style={{ border: '2px solid rgba(167,139,250,0.3)', boxShadow: '0 0 60px rgba(124,58,237,0.35), 0 40px 90px -30px #000' }} />
        </div>
        {CELLS.map((c, i) => {
          const at = beat(2 + i);
          const t = springAt(f, at, { damping: 12, stiffness: 260 });
          if (f < at) return null;
          const col = i % 2, row = Math.floor(i / 2);
          return (
            <div key={i} style={{ position: 'absolute', left: 40 + col * 510, top: 990 + row * 410, transform: `scale(${mix(1.6, 1, t)})`, opacity: Math.min(1, t * 2), transformOrigin: '50% 50%' }}>
              <Crop src={SRC} imgW={IW} imgH={IH} x={c.x} y={c.y} w={266} h={214} width={490} radius={24}
                style={{ border: '2px solid rgba(167,139,250,0.35)', boxShadow: `0 0 ${50 * (1 - t) + 20}px rgba(139,92,246,0.45)` }} />
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
