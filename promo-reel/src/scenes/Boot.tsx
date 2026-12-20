import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FrameSeq } from '../components';
import { FONT_BODY } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';

// S1 — the site's real loading-intro robot (captured frame-by-frame from tech-iitb.org, portrait @2x).
// Source frames: robot floats in (0–20), raises arm (~60), charges (~100–124), burst (~125), iris (~132).
export const Boot: React.FC<{ dur: number; portrait: boolean }> = ({ dur, portrait }) => {
  const f = useCurrentFrame();
  const src = (x: number) => 8 + x * 1.06; // f=116 → src ≈131 (burst iris lands on the drop)
  const push = portrait ? mix(2.0, 2.35, ramp(f, 0, dur, EASE.smooth)) : mix(1.8, 2.1, ramp(f, 0, dur, EASE.smooth));
  const typed = 'booting tech-iitb.org';
  const n = Math.floor(ramp(f, 10, 40, EASE.linear) * typed.length);
  const capOut = ramp(f, 92, 12, EASE.exit);
  return (
    <AbsoluteFill style={{ background: '#07040d', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: portrait ? '50% 47%' : '50% 52%' }}>
        <FrameSeq name={portrait ? 'intro_v' : 'intro'} count={portrait ? 150 : 250} map={src} />
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1380, textAlign: 'center', fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 44, letterSpacing: '0.08em', color: '#cfc6ff', opacity: 1 - capOut, textShadow: '0 0 18px rgba(139,92,246,0.7)' }}>
        <span style={{ color: '#8b7bff' }}>&gt;_ </span>{typed.slice(0, n)}
        <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0 }}>▌</span>
      </div>
    </AbsoluteFill>
  );
};
