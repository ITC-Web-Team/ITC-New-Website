import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FrameSeq, NewPill } from '../components';
import { C, FONT_DISPLAY, LIVE_GRAD } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';
import { springAt } from '../lib/spring';

// Gojo sprite position in the capture (image px), measured from frames 16–58.
const FOCUS = { cx: 801, cy: 330, w: 470 };

// S10 — Team page (new): a real capture of the cursor hovering profile cards so Gojo peeks out from the card edge.
// The capture is a 1920×1080 viewport (deviceScaleFactor `scale`); we frame a region around the hovered cards.
export const Team: React.FC<{ dur: number; beat: (n: number) => number; bg?: string; region: { x: number; y: number; w: number; h: number }; scale: number; count: number }> = ({ dur, beat, bg, region, scale, count }) => {
  const f = useCurrentFrame();
  const W = 980, H = W * region.h / region.w;
  const k = W / region.w;
  const inT = springAt(f, 0, { damping: 16, stiffness: 140 });
  const zt = ramp(f, 12, 22, EASE.smooth);
  const cur = ramp(f, 4, 26, EASE.smooth);
  const zoom = mix(1, region.w / FOCUS.w, zt) * (1 + 0.04 * ramp(f, 34, dur, EASE.linear));
  const fx = mix(region.x + region.w / 2, FOCUS.cx, zt), fy = mix(region.y + region.h / 2, FOCUS.cy, zt);
  const exit = ramp(f, dur - 8, 8, EASE.exit);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      {bg && <AbsoluteFill style={{ opacity: 0.7 }}><FrameSeq name={bg} count={120} loop /></AbsoluteFill>}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(3,3,3,0.85) 0%, rgba(3,3,3,0.2) 30%, rgba(3,3,3,0.3) 80%, rgba(3,3,3,0.85) 100%)' }} />
      <AbsoluteFill style={{ opacity: 1 - exit, transform: `scale(${1 + exit * 0.08})` }}>
        <div style={{ position: 'absolute', left: 80, top: 160, fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 112, lineHeight: 1.0, letterSpacing: '-0.04em', color: '#fff' }}>
          <div style={{ opacity: ramp(f, 0, 14, EASE.out) }}>Meet the team.</div>
          <div style={{ fontSize: 66, fontWeight: 600, marginTop: 20, opacity: ramp(f, beat(3), 14, EASE.out), letterSpacing: '-0.02em' }}>
            …and say hi to <span style={{ backgroundImage: LIVE_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>Gojo.</span>
          </div>
        </div>
        <NewPill at={beat(3) + 4} top={440} left={80} label="NEW · HOVER ANY CARD" />
        <div style={{ position: 'absolute', left: (1080 - W) / 2, top: 560, width: W, height: H, borderRadius: 28, overflow: 'hidden', transform: `translateY(${mix(900, 0, inT)}px)`, border: '3px solid rgba(196,181,253,0.35)', boxShadow: '0 0 60px rgba(124,58,237,0.4), 0 40px 90px -20px #000' }}>
          {/* camera: open wide on the grid, then dolly in on the card edge where Gojo peeks out (capture f12–16) */}
          <div style={{ position: 'absolute', left: W / 2 - fx * k * zoom, top: H / 2 - fy * k * zoom, width: 1920 * k * zoom, height: 1080 * k * zoom }}>
            <FrameSeq name="gojo" count={count} start={0} speed={0.35} />
            {/* cursor (the capture's synthetic mouse has no visible pointer) glides onto the card before Gojo peeks */}
            <svg viewBox="0 0 24 24" style={{ position: 'absolute', left: mix(1010, 830, cur) * k * zoom, top: mix(720, 300, cur) * k * zoom, width: 22 * k * zoom, height: 22 * k * zoom, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.6))', opacity: ramp(f, 2, 6, EASE.out) }}>
              <path d="M3 2 L3 20 L8 15.5 L11.5 22.5 L14.5 21 L11 14.2 L17.5 14.2 Z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
