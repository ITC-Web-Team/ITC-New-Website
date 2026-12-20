import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Crop, FrameSeq } from '../components';
import { C, FONT_DISPLAY } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';
import { springAt } from '../lib/spring';

// S9 — Hall of Fame: real 3D ribbon scene (portrait capture) + the Inter IIT Tech Meet 13.0 card,
// which flips in on Y (card-flip-reveal grammar) so it doesn't repeat the opening slam.
export const Hof: React.FC<{ dur: number; beat: (n: number) => number; card: { src: string; aspect: number }; bg?: string }> = ({ dur, beat, card, bg }) => {
  const f = useCurrentFrame();
  const flip = springAt(f, beat(1), { damping: 15, stiffness: 140 });
  const table = springAt(f, beat(3), { damping: 16, stiffness: 160 });
  const exit = ramp(f, dur - 8, 8, EASE.exit);
  const sheenX = ramp(f, beat(1) + 6, 14, EASE.smooth);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      {bg && <AbsoluteFill><FrameSeq name={bg} count={150} loop /></AbsoluteFill>}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(3,3,3,0.75) 0%, rgba(3,3,3,0) 30%, rgba(3,3,3,0) 70%, rgba(3,3,3,0.8) 100%)' }} />
      <AbsoluteFill style={{ opacity: 1 - exit }}>
        <div style={{ position: 'absolute', left: 80, top: 170, fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 104, lineHeight: 1.0, letterSpacing: '-0.04em', color: '#fff', opacity: ramp(f, 0, 14, EASE.out) }}>
          Hall of Fame
          <div style={{ fontSize: 60, fontWeight: 600, marginTop: 20, letterSpacing: '-0.02em' }}>
            Inter IIT Tech Meet 13.0 — 2nd overall
          </div>
        </div>
        <div style={{ position: 'absolute', left: 50, top: 560, perspective: 1600 }}>
          <div style={{ transform: `rotateY(${mix(-95, 0, flip)}deg) scale(${mix(0.8, 1, flip)})`, opacity: f < beat(1) ? 0 : 1, position: 'relative', borderRadius: 22, overflow: 'hidden', boxShadow: '0 0 60px rgba(139,92,246,0.4), 0 40px 90px -20px #000' }}>
            <Crop src={card.src} imgW={1200} imgH={420} x={0} y={0} w={600} h={420} width={980} />
            <div style={{ position: 'absolute', top: 0, bottom: 0, width: 220, left: `${mix(-30, 120, sheenX)}%`, background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.18), transparent)', transform: 'skewX(-16deg)' }} />
          </div>
        </div>
        <div style={{ position: 'absolute', left: 50, top: 1270, transform: `translateY(${mix(700, 0, table)}px)`, opacity: Math.min(1, table * 2) }}>
          <Crop src={card.src} imgW={1200} imgH={420} x={600} y={0} w={600} h={300} width={980} radius={22} style={{ boxShadow: '0 0 40px rgba(139,92,246,0.3), 0 40px 90px -20px #000' }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
