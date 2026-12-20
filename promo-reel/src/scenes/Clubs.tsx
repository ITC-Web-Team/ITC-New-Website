import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FrameSeq } from '../components';
import { C, FONT_DISPLAY, LIVE_GRAD } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';

// S5 — the Clubs page's 3D worlds (one real Spline scene per club, 30fps captures).
// picker-carousel-feature-cycle adapted: the focus slot is fixed, the strip of club scenes moves through it,
// one snap every 2 beats (outQuint travel + real hold — HOLD is the card's "命门"), distance falloff on
// opacity/scale/saturation keeps the eye on the centre band.
const outQuint = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 5);
const BAND_W = 1000;
const BAND_H = Math.round(BAND_W * 9 / 16); // 563
const GAP = 46;
const ROW = BAND_H + GAP;
const CENTER_Y = 1080;
const HOLD = 5 / 14;

export const Clubs: React.FC<{ dur: number; beat: (n: number) => number; clubs: string[] }> = ({ dur, beat, clubs }) => {
  const f = useCurrentFrame();
  const step = beat(2);
  const k = Math.floor(f / step);
  const local = (f - k * step) / step;
  const pos = Math.min(clubs.length - 1, k - 1 + outQuint(local / (1 - HOLD))) ;
  const p = Math.max(0, f < step ? 0 : pos); // first 2 beats: hold on "THE CLUBS"
  const intro = ramp(f, 0, 14, EASE.snappy);
  const exit = ramp(f, dur - 8, 8, EASE.exit);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translateY(${mix(500, 0, intro)}px) scale(${1 - exit * 0.08})`, opacity: 1 - exit }}>
        {clubs.map((name, i) => {
          const d = Math.abs(i - p);
          if (d > 2.2) return null;
          const op = d <= 1 ? mix(1, 0.5, d) : mix(0.5, 0.15, Math.min(1, d - 1));
          const sc = mix(1, 0.86, Math.min(1, d / 2));
          const y = CENTER_Y + (i - p) * ROW * sc - BAND_H / 2;
          const focus = Math.max(0, 1 - d * 2);
          return (
            <div key={name} style={{ position: 'absolute', left: (1080 - BAND_W) / 2, top: y, width: BAND_W, height: BAND_H, borderRadius: 28, overflow: 'hidden', opacity: op, transform: `scale(${sc})`, filter: `saturate(${mix(0.35, 1, focus)})`,
              border: `3px solid rgba(196,181,253,${0.15 + 0.5 * focus})`, boxShadow: `0 0 ${60 * focus}px rgba(139,92,246,${0.5 * focus}), 0 30px 80px -30px #000` }}>
              <FrameSeq name={name} count={54} loop start={i * 7} style={{ transform: 'scale(1.04)', filter: 'brightness(1.35) contrast(1.08) saturate(1.15)' }} />
            </div>
          );
        })}
      </AbsoluteFill>
      {/* top/bottom fade masks */}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, #030303 0%, rgba(3,3,3,0.92) 14%, rgba(3,3,3,0) 32%, rgba(3,3,3,0) 70%, rgba(3,3,3,0.9) 86%, #030303 100%)' }} />
      <div style={{ position: 'absolute', left: 80, top: 150, fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 112, lineHeight: 1, letterSpacing: '-0.04em', color: '#fff', opacity: ramp(f, 4, 14, EASE.out) * (1 - exit) }}>
        <span style={{ backgroundImage: LIVE_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>11 clubs.</span>
        <div style={{ fontSize: 64, fontWeight: 600, marginTop: 18, letterSpacing: '-0.01em', color: C.ink, opacity: ramp(f, beat(1), 14, EASE.out) }}>Each with its own 3D world.</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1680, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 52, color: '#ddd6fe', opacity: ramp(f, beat(3), 14, EASE.out) * (1 - exit) }}>
        tech-iitb.org/clubs
      </div>
    </AbsoluteFill>
  );
};
