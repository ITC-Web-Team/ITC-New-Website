import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { BrowserWindow, FrameSeq, NeonRings } from '../components';
import { C, FONT_DISPLAY, HERO_GRAD, LIVE_GRAD } from '../theme';
import { EASE, bezier, mix, ramp } from '../lib/Polish';
import { springAt } from '../lib/spring';

// S3 — real hero: the ITC Spline scene ("INSTITUTE TECHNICAL COUNCIL" + light ribbon) captured at 30fps
// from tech-iitb.org, inside a tilted browser window (poster composition). Kanada-perspective swing-in.
const LATE = bezier(0.62, 0, 0.3, 1);
export const Hero: React.FC<{ dur: number; beat: (n: number) => number }> = ({ dur, beat }) => {
  const f = useCurrentFrame();
  const inX = ramp(f, 0, 18, EASE.snappy);
  const pose = ramp(f, 0, 16, LATE);
  const over = springAt(f, 16, { damping: 16 });
  const ry = f < 16 ? mix(-62, -16 + 6, pose) : mix(-10, -16, over);
  const pushIn = ramp(f, dur - 16, 16, EASE.exit); // hand-off: dive into the window
  const scale = mix(1.8, 1, pose) * mix(1, 4.2, pushIn) * (1 + 0.04 * ramp(f, 18, dur, EASE.linear));
  const words = ['Tinker.', 'Innovate.', 'Create.'];
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      <NeonRings id="hero" cx={560} cy={1180} rx={700} ry={300} rot={-24} spin={f / 700 + 0.2} opacity={1 - pushIn} />
      <AbsoluteFill style={{ perspective: 1800, opacity: 1 - ramp(f, dur - 6, 6, EASE.linear) }}>
        <div style={{ position: 'absolute', left: 20, top: 880, transform: `translateX(${mix(1300, 0, inX)}px) rotateY(${ry}deg) rotateX(7deg) rotateZ(-5deg) scale(${scale})`, transformOrigin: '50% 50%', transformStyle: 'preserve-3d' }}>
          <BrowserWindow width={960}>
            <FrameSeq name="hero" count={180} loop start={10} />
          </BrowserWindow>
        </div>
      </AbsoluteFill>
      {/* beat-locked words on b20 / b22 / b24 */}
      <div style={{ position: 'absolute', left: 80, top: 230, opacity: 1 - pushIn }}>
        {words.map((w, i) => {
          const t = ramp(f, beat(2 + i * 2), 14, EASE.snappy);
          return (
            <div key={w} style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 150, lineHeight: 1.0, letterSpacing: '-0.04em', opacity: t, transform: `translateX(${mix(-80, 0, t)}px)`, filter: t < 0.98 ? `blur(${(1 - t) * 12}px)` : undefined }}>
              <span style={{ backgroundImage: i === 2 ? LIVE_GRAD : HERO_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{w}</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 80, top: 1660, fontFamily: FONT_DISPLAY, fontWeight: 500, fontSize: 52, color: C.lavender, opacity: ramp(f, beat(7), 14, EASE.out) * (1 - pushIn) }}>
        Real 3D, right in your browser.
      </div>
    </AbsoluteFill>
  );
};
