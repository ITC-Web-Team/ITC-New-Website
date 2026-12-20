import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Crop, FrameSeq, NewPill } from '../components';
import { C, FONT_DISPLAY, LIVE_GRAD } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';
import { springAt } from '../lib/spring';

// S7 — Events (new): the real 3D wave from /events (portrait capture) behind the real calendar card,
// club-colour filter chips and the "Ongoing" list (2x element cutouts). Each piece lands on its own beat.
export const Events: React.FC<{ dur: number; beat: (n: number) => number; bg?: string }> = ({ dur, beat, bg }) => {
  const f = useCurrentFrame();
  const cal = springAt(f, beat(1), { damping: 16, stiffness: 150 });
  const chips = ramp(f, beat(3), 14, EASE.snappy);
  const list = springAt(f, beat(5), { damping: 15, stiffness: 160 });
  const exit = ramp(f, dur - 8, 8, EASE.exit);
  const push = ramp(f, beat(8) - 4, 14, EASE.snappy); // dive into the ongoing-events list
  const tag = ramp(f, beat(10), 8, EASE.snappy);
  const CW = 980, CH = CW * 740 / 726.14;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      {bg && <AbsoluteFill><FrameSeq name={bg} count={150} loop /></AbsoluteFill>}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(3,3,3,0.8) 0%, rgba(3,3,3,0.1) 30%, rgba(3,3,3,0.1) 80%, rgba(3,3,3,0.7) 100%)' }} />
      <AbsoluteFill style={{ opacity: 1 - exit, transform: `scale(${(1 + exit * 0.08) * mix(1, 1.6, push) * (1 + 0.04 * ramp(f, beat(9), dur, EASE.linear))})`, transformOrigin: '74% 92%' }}>
        <div style={{ position: 'absolute', left: 80, top: 160, fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 112, lineHeight: 1.0, letterSpacing: '-0.04em', color: '#fff' }}>
          <div style={{ opacity: ramp(f, 0, 14, EASE.out) }}>Every event.</div>
          <div style={{ opacity: ramp(f, 8, 14, EASE.out) }}><span style={{ backgroundImage: LIVE_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>One calendar.</span></div>
        </div>
        <NewPill at={beat(1) + 4} top={190} left={850} />
        {/* filter chips: each club's colour matches its dots */}
        <div style={{ position: 'absolute', left: 0, top: 480, width: 1080, overflow: 'hidden', opacity: chips, WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 60px, #000 1000px, transparent 1080px)' }}>
          <div style={{ display: 'flex', gap: 14, width: 'max-content', transform: `translateX(${mix(400, 50, chips) - 6 * f}px)` }}>
            <Crop src="stills/events_view.png" imgW={1920} imgH={1080} x={355} y={106} w={1170} h={40} width={2600} />
            <Crop src="stills/events_view.png" imgW={1920} imgH={1080} x={355} y={146} w={660} h={40} width={1467} />
          </div>
        </div>
        <div style={{ position: 'absolute', left: 50, top: 610, perspective: 1600 }}>
          <div style={{ transform: `rotateX(${mix(55, 0, cal)}deg) translateY(${mix(500, 0, cal)}px)`, opacity: Math.min(1, cal * 1.5), transformOrigin: '50% 100%' }}>
            <Img src={staticFile('stills/events_card_0.png')} style={{ width: CW, height: CH, borderRadius: 22, boxShadow: '0 0 60px rgba(124,58,237,0.35), 0 40px 90px -20px #000', display: 'block' }} />
          </div>
        </div>
        <div style={{ position: 'absolute', left: 520, top: 1240, transform: `translateX(${mix(700, 0, list)}px) rotate(${mix(8, -2, list)}deg)` }}>
          <Crop src="stills/events_card_2.png" imgW={453.86} imgH={614} x={0} y={0} w={453.86} h={430} width={520} radius={22}
            style={{ boxShadow: '0 0 50px rgba(124,58,237,0.4), 0 40px 90px -20px #000', border: '2px solid rgba(167,139,250,0.3)' }} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(3,3,3,0.95) 0%, rgba(3,3,3,0.85) 26%, rgba(3,3,3,0) 42%)', opacity: tag * (1 - exit) }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 124, lineHeight: 0.95, letterSpacing: '-0.045em', color: '#fff', opacity: tag * (1 - exit), transform: `scale(${mix(1.5, 1, tag)})`, textShadow: '0 8px 40px rgba(0,0,0,0.9)' }}>
        Never miss<br /><span style={{ backgroundImage: LIVE_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>a thing.</span>
      </div>
    </AbsoluteFill>
  );
};
