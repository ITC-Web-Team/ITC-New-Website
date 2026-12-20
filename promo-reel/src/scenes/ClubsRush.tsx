import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FrameSeq } from '../components';
import { C, FONT_DISPLAY, LIVE_GRAD } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';

// Clubs page 3D worlds, real 30fps captures. Not a walkthrough: hard cuts on every beat (b2–b14), then a
// half-beat rush through all 12 (b14–b20), then the last world holds and pushes in under the URL.
export const CLUBS = [
  { f: 'club0', name: 'THE CLUBS', c: '#c084fc' },
  { f: 'club1', name: 'KRITTIKA', c: '#e0e7ff' },
  { f: 'club2', name: 'WEB & CODING', c: '#fb923c' },
  { f: 'club3', name: 'MATHS & PHYSICS', c: '#f472b6' },
  { f: 'club4', name: 'CYBER SECURITY', c: '#2dd4bf' },
  { f: 'club5', name: 'BIOX', c: '#f97316' },
  { f: 'club6', name: 'ELECTRONICS & ROBOTICS', c: '#22d3ee' },
  { f: 'club7', name: "TINKERERS' LAB", c: '#818cf8' },
  { f: 'club8', name: 'ENERGY', c: '#5eead4' },
  { f: 'club9', name: 'CHEMISTRY', c: '#a3e635' },
  { f: 'club10', name: 'QUANT', c: '#f43f5e' },
  { f: 'club11', name: 'AEROMODELLING', c: '#60a5fa' },
];

const BAND_H = 608; // 1080 × 9/16
export const ClubsRush: React.FC<{ dur: number; beat: (n: number) => number }> = ({ dur, beat }) => {
  const f = useCurrentFrame();
  // cut list: [startFrame, clubIndex]
  const cuts: [number, number][] = [];
  for (let i = 0; i < 12; i++) cuts.push([beat(2 + i), i]);
  for (let i = 0; i < 12; i++) cuts.push([beat(14 + i * 0.5), (i + 1) % 12]);
  cuts.push([beat(20), 11]);
  let ci = -1;
  for (let i = 0; i < cuts.length; i++) if (f >= cuts[i][0]) ci = i;
  const intro = ci < 0;
  const cutAt = ci >= 0 ? cuts[ci][0] : 0;
  const club = CLUBS[ci >= 0 ? cuts[ci][1] : 0];
  const since = f - cutAt;
  const final = ci === cuts.length - 1;
  const rush = ci >= 12 && !final;
  const punch = final ? 1 + 0.12 * ramp(since, 0, dur - cutAt, EASE.smooth) : mix(1.14, 1, ramp(since, 0, rush ? 5 : 8, EASE.snappy));
  const flash = since < 3 && !intro ? [0.35, 0.14, 0.04][since] : 0;
  const exit = ramp(f, dur - 6, 6, EASE.exit);
  const idx = ci >= 0 ? cuts[ci][1] : 0;
  // title: 11 clubs. / 11 worlds. (b0–b2, then rides small on top)
  const t1 = ramp(f, 0, 8, EASE.snappy), t2 = ramp(f, beat(1), 8, EASE.snappy);
  const big = 1 - ramp(f, beat(2) - 4, 8, EASE.smooth);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden', opacity: 1 - exit }}>
      {!intro && (
        <>
          {/* full-bleed glow plate of the same world */}
          <AbsoluteFill style={{ opacity: 0.55, filter: 'blur(26px) saturate(1.6) brightness(1.3)', transform: `scale(${1.25 * punch})` }}>
            <FrameSeq name={club.f} count={54} loop start={idx * 5 + Math.floor(since / 2)} fit="cover" />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: 'radial-gradient(ellipse 90% 60% at 50% 50%, rgba(3,3,3,0.1), rgba(3,3,3,0.75) 80%)' }} />
          <div style={{ position: 'absolute', left: 0, top: 960 - BAND_H / 2, width: 1080, height: BAND_H, transform: `scale(${punch})`, boxShadow: `0 0 120px ${club.c}66`, borderTop: `3px solid ${club.c}`, borderBottom: `3px solid ${club.c}`, overflow: 'hidden' }}>
            <FrameSeq name={club.f} count={54} loop start={idx * 5} style={{ filter: 'brightness(1.35) contrast(1.08) saturate(1.2)' }} />
          </div>
          {/* club name + counter */}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: club.name.length > 14 ? 84 : 116, letterSpacing: '-0.03em', lineHeight: 1, color: club.c, textShadow: `0 0 40px ${club.c}88`, transform: `translateY(${mix(40, 0, ramp(since, 0, 6, EASE.snappy))}px)` }}>
            {club.name}
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 1480, textAlign: 'center', fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 40, letterSpacing: '0.3em', color: 'rgba(237,233,254,0.75)' }}>
            {idx === 0 ? '— 3D —' : `${String(idx).padStart(2, '0')} / 11`}
          </div>
        </>
      )}
      {/* title */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: mix(330, 690, big), textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 900, letterSpacing: '-0.045em', lineHeight: 0.95, fontSize: mix(120, 210, big), color: '#fff' }}>
        <div style={{ opacity: t1, transform: `scale(${mix(1.5, 1, t1)})` }}>11 clubs.</div>
        <div style={{ opacity: t2, transform: `scale(${mix(1.5, 1, t2)})` }}><span style={{ backgroundImage: LIVE_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>11 worlds.</span></div>
      </div>
      {final && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1620, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 60, color: '#fff', opacity: ramp(since, 4, 10, EASE.out) }}>
          tech-iitb.org/clubs
        </div>
      )}
      {flash > 0 && <AbsoluteFill style={{ background: club.c, opacity: flash, mixBlendMode: 'screen' }} />}
    </AbsoluteFill>
  );
};
