import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { NeonRings, Logo, WebTeamLogo } from '../components';
import { C, FONT_DISPLAY, LIVE_GRAD } from '../theme';
import { EASE, bezier, mix, ramp } from '../lib/Polish';
import { springAt } from '../lib/spring';

const EASE_IN_QUAD = bezier(0.55, 0.085, 0.68, 0.53);
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// Score-slam (slam-entrance-moves · B) adapted: hover 0–LEAD, 6f ease-in drop, impact on the beat, spring settle.
const slam = (f: number, impact: number) => {
  const hover = ramp(f, impact - 12, 6, EASE.smooth);
  const drop = ramp(f, impact - 6, 6, EASE_IN_QUAD);
  const settle = springAt(f, impact, { damping: 14, stiffness: 260 });
  const scale = f < impact ? mix(mix(2.75, 2.6, hover), 0.965, drop) : mix(0.965, 1, settle);
  const op = ramp(f, impact - 12, 4, EASE.out) * mix(0.5, 1, drop);
  const blur = f < impact ? Math.max(0, (scale - 1) / 1.75) * 10 : 0;
  return { scale, op, blur, rot: mix(4, 0, drop) };
};

/** Impact ring (white core + violet bloom; spread out-cubic, fade linear — demo's decoupling rule). */
const Ring: React.FC<{ f: number; at: number; cx: number; cy: number }> = ({ f, at, cx, cy }) => {
  if (f < at || f >= at + 16) return null;
  const t = ramp(f, at, 16, EASE.snappy);
  const lin = ramp(f, at, 16, EASE.linear);
  const d = mix(140, 1700, t);
  const op = lin < 0.6 ? mix(1, 0.65, lin / 0.6) : mix(0.65, 0, (lin - 0.6) / 0.4);
  return (
    <>
      <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: '50%', opacity: op, boxShadow: `0 0 ${40 + t * 40}px ${8 + t * 8}px rgba(139,92,246,0.45), inset 0 0 ${40 + t * 40}px rgba(139,92,246,0.3)` }} />
      <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: '50%', opacity: op, border: `${mix(10, 1.5, t)}px solid rgba(245,240,255,0.95)`, boxSizing: 'border-box' }} />
    </>
  );
};

export const LEAD_LIVE = 12; // scene starts 12f before the drop so the slam's hover/drop reads
export const Live: React.FC<{ dur: number; beat: (n: number) => number }> = ({ dur, beat }) => {
  const f = useCurrentFrame();
  const I1 = LEAD_LIVE;                    // b8  — "WE ARE"
  const I2 = LEAD_LIVE + beat(2);          // b10 — "LIVE."
  const a = slam(f, I1);
  const b = slam(f, I2);
  const ringDraw = ramp(f, I2, beat(3), EASE.out);
  const spin = (f - I2) / 900;
  const sub = ramp(f, I2 + beat(2), 16, EASE.snappy);
  const exit = ramp(f, dur - 10, 10, EASE.exit);
  const hold = 1 + 0.06 * ramp(f, I2 + 6, dur - I2 - 16, EASE.linear); // slow push through the hold
  // screen shake: 5f exponential decay, vertical bias — only on the LIVE slam (one shake source per shot)
  let sx = 0, sy = 0;
  if (f >= I2 && f < I2 + 5) { const t = f - I2; const amp = 18 * Math.exp(-t * 0.85); sx = amp * 0.4 * (rnd(f * 7) * 2 - 1); sy = amp * (t === 0 ? 1 : rnd(f * 13) * 2 - 1); }
  const flash = (at: number) => (f >= at && f < at + 3 ? [0.42, 0.16, 0.04][f - at] : 0);
  const bgIn = ramp(f, I1 - 4, 8, EASE.out);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: C.bg, opacity: bgIn }} />
      <AbsoluteFill style={{ opacity: bgIn, background: 'radial-gradient(ellipse 70% 40% at 30% 70%, rgba(91,108,255,0.10), transparent 70%), radial-gradient(ellipse 60% 40% at 80% 60%, rgba(168,85,247,0.12), transparent 70%)' }} />
      <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) scale(${hold * (1 + exit * 0.6)})`, opacity: 1 - exit, filter: exit > 0.02 ? `blur(${exit * 16}px)` : undefined }}>
        <NeonRings id="live" cx={600} cy={1330} rx={640} ry={270} rot={-20} draw={ringDraw} spin={spin} opacity={f >= I2 ? 1 : 0} />
        <Ring f={f} at={I1} cx={470} cy={700} />
        <Ring f={f} at={I2} cx={470} cy={1000} />
        <div style={{ position: 'absolute', left: 70, top: 470, fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 250, lineHeight: 0.86, letterSpacing: '-0.045em', color: '#fff' }}>
          <div style={{ transform: `scale(${a.scale}) rotate(${a.rot}deg)`, transformOrigin: '40% 50%', opacity: a.op, filter: a.blur > 0.4 ? `blur(${a.blur}px)` : undefined }}>WE ARE</div>
          <div style={{ transform: `scale(${b.scale}) rotate(${b.rot}deg)`, transformOrigin: '30% 50%', opacity: b.op, filter: b.blur > 0.4 ? `blur(${b.blur}px)` : undefined, fontSize: 330, marginTop: 10 }}>
            <span style={{ backgroundImage: LIVE_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 0 30px rgba(139,92,246,0.45))' }}>LIVE.</span>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 80, top: 1640, fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 60, lineHeight: 1.1, color: C.ink, opacity: sub, transform: `translateY(${mix(30, 0, sub)}px)` }}>
          The new <span style={{ color: C.v300 }}>tech-iitb.org</span>
        </div>
        <Logo style={{ left: 70, top: 110, width: 300, opacity: ramp(f, I1 + 6, 12, EASE.out) }} />
        <WebTeamLogo style={{ right: 60, top: 96, width: 260, opacity: ramp(f, I1 + 10, 12, EASE.out) }} />
      </AbsoluteFill>
      {flash(I1) + flash(I2) > 0 && <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 40% 55%, #efe7ff 0%, #a78bfa 55%, #6d28d9 100%)', opacity: flash(I1) + flash(I2) }} />}
    </AbsoluteFill>
  );
};
