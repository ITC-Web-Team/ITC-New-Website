import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BrowserWindow, FrameSeq } from '../components';
import { C, FONT_DISPLAY, LIVE_GRAD } from '../theme';
import { EASE, bezier, mix, ramp } from '../lib/Polish';

// A wall of real tech-iitb.org pages in browser windows. Starts locked inside the centre window (the hero),
// pulls back hard on b1 to reveal the tilted 3×4 wall, rows drift in opposite directions, and on the last
// beat the wall whips up and out.
type Tile = { kind: 'seq'; name: string; count: number; start?: number; url: string } | { kind: 'img'; src: string; pos?: string; url: string };
const TILES: Tile[] = [
  { kind: 'seq', name: 'club1', count: 54, url: 'tech-iitb.org/clubs' },
  { kind: 'img', src: 'stills/events_card_0.png', pos: '50% 0%', url: 'tech-iitb.org/events' },
  { kind: 'seq', name: 'club3', count: 54, url: 'tech-iitb.org/clubs' },
  { kind: 'seq', name: 'club7', count: 54, url: 'tech-iitb.org/clubs' },
  { kind: 'seq', name: 'hero', count: 180, start: 40, url: 'tech-iitb.org' },
  { kind: 'seq', name: 'club11', count: 54, url: 'tech-iitb.org/clubs' },
  { kind: 'seq', name: 'club5', count: 54, url: 'tech-iitb.org/clubs' },
  { kind: 'img', src: 'stills/home_explore.png', pos: '50% 30%', url: 'tech-iitb.org' },
  { kind: 'seq', name: 'club2', count: 54, url: 'tech-iitb.org/clubs' },
  { kind: 'seq', name: 'club10', count: 54, url: 'tech-iitb.org/clubs' },
  { kind: 'seq', name: 'about', count: 120, url: 'tech-iitb.org' },
  { kind: 'seq', name: 'club8', count: 54, url: 'tech-iitb.org/clubs' },
];
const WW = 620, WH = WW / (16 / 9) + 64 * 0.62, GX = 60, GY = 50;
const PULL = bezier(0.7, 0, 0.15, 1);

export const Wall: React.FC<{ dur: number; beat: (n: number) => number }> = ({ dur, beat }) => {
  const f = useCurrentFrame();
  const pull = ramp(f, beat(1) - 6, 16, PULL);
  const out = ramp(f, dur - 7, 7, bezier(0.55, 0, 0.9, 0.3));
  const zoom = mix(1080 / WW * 1.02, 0.95, pull);
  const tilt = mix(0, 1, pull);
  const t1 = ramp(f, beat(3), 8, EASE.snappy), t2 = ramp(f, beat(5), 8, EASE.snappy);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      <AbsoluteFill style={{ perspective: 2200 }}>
        <div style={{ position: 'absolute', left: 540, top: 960, transformStyle: 'preserve-3d',
          transform: `translateY(${-out * 2600}px) scale(${zoom}) rotateX(${18 * tilt}deg) rotateY(${-14 * tilt}deg) rotateZ(${-8 * tilt}deg)` }}>
          {TILES.map((t, i) => {
            const col = i % 3, row = Math.floor(i / 3);
            const drift = (row % 2 ? -1 : 1) * 3.2 * f * tilt;
            const x = (col - 1) * (WW + GX) - WW / 2 + drift;
            const y = (row - 1 - 0.5 * tilt) * (WH + GY) - WH / 2;
            return (
              <div key={i} style={{ position: 'absolute', left: x, top: y }}>
                <BrowserWindow width={WW} url={t.url} glow={i === 4 ? 1.2 : 0.8}>
                  {t.kind === 'seq' ? <FrameSeq name={t.name} count={t.count} loop start={t.start ?? i * 6} style={t.name.startsWith('club') ? { filter: 'brightness(1.3) saturate(1.2)' } : undefined} /> :
                    <Img src={staticFile(t.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: t.pos }} />}
                </BrowserWindow>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(3,3,3,0.9) 0%, rgba(3,3,3,0) 28%, rgba(3,3,3,0) 66%, rgba(3,3,3,0.92) 100%)', opacity: pull }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 150, lineHeight: 0.95, letterSpacing: '-0.05em', color: '#fff', opacity: t1 * (1 - out), transform: `scale(${mix(1.5, 1, t1)})` }}>
        One site.
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1560, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 96, lineHeight: 1, letterSpacing: '-0.04em', color: '#fff', opacity: t2 * (1 - out), transform: `scale(${mix(1.5, 1, t2)})` }}>
        Everything tech<br /><span style={{ backgroundImage: LIVE_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>at IIT Bombay.</span>
      </div>
    </AbsoluteFill>
  );
};
