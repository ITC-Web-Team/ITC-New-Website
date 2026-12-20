import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BrowserWindow, FrameSeq, Logo, NeonRings, WebTeamLogo } from '../components';
import { C, FONT_DISPLAY, LIVE_GRAD } from '../theme';
import { EASE, mix, ramp } from '../lib/Polish';
import { springAt } from '../lib/spring';

// S12 — poster lockup: two real windows fly in and settle on the neon ring, URL pill is the biggest read.
export const Outro: React.FC<{ dur: number; beat: (n: number) => number }> = ({ dur, beat }) => {
  const f = useCurrentFrame();
  const w1 = springAt(f, 0, { damping: 15, stiffness: 120 });
  const w2 = springAt(f, 5, { damping: 15, stiffness: 120 });
  const ring = ramp(f, 0, 30, EASE.out);
  const t1 = ramp(f, beat(2), 16, EASE.snappy);
  const t2 = ramp(f, beat(2) + 5, 16, EASE.snappy);
  const pill = springAt(f, beat(4), { damping: 12, stiffness: 200 });
  const sheen = ramp(f, beat(4) + 10, 22, EASE.smooth);
  const logos = ramp(f, beat(1), 14, EASE.out);
  const head = ramp(f, beat(1) + 4, 12, EASE.snappy); // poster headline returns for the lockup
  const fadeOut = ramp(f, dur - 12, 12, EASE.linear);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 60% 35% at 60% 52%, rgba(124,58,237,0.16), transparent 70%)' }} />
      <NeonRings id="outro" cx={560} cy={930} rx={720} ry={300} rot={-22} draw={ring} spin={f / 800} lines={18} />
      <AbsoluteFill style={{ perspective: 2000 }}>
        {/* back window: Our family logo wall */}
        <div style={{ position: 'absolute', left: 300, top: 470, transform: `translate(${mix(900, 0, w1)}px, ${mix(-300, 0, w1)}px) rotateY(-18deg) rotateX(8deg) rotateZ(-6deg) scale(${mix(0.7, 1, w1)})` }}>
          <BrowserWindow width={760} glow={0.8}>
            <Img src={staticFile('stills/home_family.png')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 10%' }} />
          </BrowserWindow>
        </div>
        {/* front window: hero */}
        <div style={{ position: 'absolute', left: 30, top: 820, transform: `translate(${mix(-1000, 0, w2)}px, ${mix(260, 0, w2)}px) rotateY(-16deg) rotateX(8deg) rotateZ(-6deg) scale(${mix(0.7, 1, w2)})` }}>
          <BrowserWindow width={820}>
            <FrameSeq name="hero" count={180} loop start={60} />
          </BrowserWindow>
        </div>
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 70, top: 300, fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 124, lineHeight: 1, letterSpacing: '-0.045em', color: '#fff', whiteSpace: 'nowrap', opacity: head, transform: `scale(${mix(1.25, 1, head)})`, transformOrigin: '0% 50%', filter: head < 0.98 ? `blur(${(1 - head) * 10}px)` : undefined }}>
        WE ARE <span style={{ backgroundImage: LIVE_GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>LIVE.</span>
      </div>
      <Logo style={{ left: 70, top: 110, width: 300, opacity: logos }} />
      <WebTeamLogo style={{ right: 60, top: 96, width: 260, opacity: logos }} />
      <div style={{ position: 'absolute', left: 80, top: 1430, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 76, lineHeight: 1.05, letterSpacing: '-0.03em', color: '#fff' }}>
        <div style={{ opacity: t1, transform: `translateY(${mix(40, 0, t1)}px)` }}>Your gateway to</div>
        <div style={{ opacity: t2, transform: `translateY(${mix(40, 0, t2)}px)` }}>IITB’s tech ecosystem.</div>
      </div>
      <div style={{ position: 'absolute', left: 80, top: 1660, transform: `scale(${pill})`, transformOrigin: 'left center' }}>
        <div style={{ position: 'relative', overflow: 'hidden', padding: '22px 46px', borderRadius: 26, border: '4px solid #b69cff', boxShadow: '0 0 40px rgba(139,92,246,0.55), inset 0 0 24px rgba(139,92,246,0.25)', fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 92, color: '#d9ccff', letterSpacing: '-0.01em', display: 'flex', alignItems: 'center', gap: 28 }}>
          tech-iitb.org <span style={{ fontSize: 78, fontWeight: 400 }}>↗</span>
          <div style={{ position: 'absolute', top: 0, bottom: 0, width: 160, left: `${mix(-30, 130, sheen)}%`, background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.35), transparent)', transform: 'skewX(-18deg)' }} />
        </div>
      </div>
      <AbsoluteFill style={{ background: '#000', opacity: fadeOut * 0 }} />
    </AbsoluteFill>
  );
};
