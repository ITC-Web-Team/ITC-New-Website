import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { FrameSeq } from '../components';
import { C, FONT_DISPLAY, LIVE_GRAD } from '../theme';
import { EASE, bezier, mix, ramp } from '../lib/Polish';

// S6 — "Our family" logo wall. deck-deal-flyin adapted: real logo tiles (element cutouts from the home page)
// are dealt from a deck with hard-accelerating cues (cue_k = start + 4k − 0.0792·k(k−1)), 8f flight with a z-arc,
// 4f overshoot settle, deck anticipation press of 48px, then the full wall rests ≥0.5s.
const DEAL = bezier(0.3, 0, 0.2, 1);
const SETTLE = bezier(0.3, 0, 0.25, 1.15);
const COLS = 6;

export const Family: React.FC<{ dur: number; beat: (n: number) => number; tiles: number; clubs: number; tileAspect: number; bg?: string }> = ({ dur, beat, tiles, clubs, tileAspect, bg }) => {
  const f = useCurrentFrame();
  const START = beat(1) + 6;
  const cue = (k: number) => START + 4 * k - 0.0792 * k * (k - 1);
  const TW = 152, GAP = 14;
  const TH = Math.round(TW / tileAspect);
  const gridW = COLS * TW + (COLS - 1) * GAP;
  const left0 = (1080 - gridW) / 2;
  const top0 = 560;
  const deckX = 540 - TW / 2, deckY = 1960;
  const press = f < START ? ramp(f, START - 10, 10, EASE.out) : 1 - ramp(f, START, 6, EASE.out);
  const landed = (n0: number, n1: number) => { let c = 0; for (let k = n0; k < n1; k++) if (f >= cue(k) + 8) c++; return c; };
  const nClubs = landed(0, clubs);
  const nTeams = landed(clubs, tiles);
  const head = ramp(f, 0, 16, EASE.snappy);
  const exit = ramp(f, dur - 8, 8, EASE.exit);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      {bg && <AbsoluteFill style={{ opacity: 0.45 }}><FrameSeq name={bg} count={120} loop /></AbsoluteFill>}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(3,3,3,0.85) 0%, rgba(10,5,20,0.55) 40%, rgba(3,3,3,0.9) 100%)' }} />
      <AbsoluteFill style={{ opacity: 1 - exit, transform: `scale(${1 + exit * 0.1})` }}>
        <div style={{ position: 'absolute', left: 80, top: 170, opacity: head, transform: `translateY(${mix(40, 0, head)}px)` }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 120, letterSpacing: '-0.04em', color: '#fff', lineHeight: 1 }}>Our family</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 60, marginTop: 22, color: C.ink, fontVariantNumeric: 'tabular-nums' }}>
            <span style={{ backgroundImage: LIVE_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{nClubs}</span> clubs ·{' '}
            <span style={{ backgroundImage: LIVE_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{nTeams}</span> tech teams
          </div>
        </div>
        {Array.from({ length: tiles }, (_, k) => {
          const c = cue(k);
          if (f < c - 1) return null;
          const col = k % COLS, row = Math.floor(k / COLS);
          const tx = left0 + col * (TW + GAP), ty = top0 + row * (TH + GAP);
          const t = ramp(f, c, 8, DEAL);
          const s = ramp(f, c + 8, 4, SETTLE);
          const jitter = (((k * 7) % 9) - 4);
          const x = mix(deckX, tx, t);
          const y = mix(deckY - press * 48, ty, t) + (1 - s) * 10 * (t >= 1 ? 1 : 0);
          const arc = Math.sin(t * Math.PI);
          const scale = (1 + 0.06 * arc) * (t >= 1 ? mix(0.97, 1, s) : 1);
          const rot = mix(jitter * 5, 0, t);
          return (
            <div key={k} style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, transform: `rotate(${rot}deg) scale(${scale})`, boxShadow: `0 ${mix(32, 3, t)}px ${mix(50, 8, t)}px -10px rgba(0,0,0,0.8)`, borderRadius: 16 }}>
              <Img src={staticFile(`stills/tile_${String(k).padStart(2, '0')}.png`)} style={{ width: '100%', height: '100%', borderRadius: 16, display: 'block' }} />
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1690, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 58, color: C.ink, opacity: ramp(f, cue(tiles - 1) + 14, 14, EASE.out) }}>
          All under one council.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
