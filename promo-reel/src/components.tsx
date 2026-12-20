import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT_BODY, FONT_DISPLAY, alpha } from './theme';
import { EASE, mix, ramp } from './lib/Polish';

const pad = (n: number) => String(n).padStart(4, '0');

/** Plays a captured frame folder (public/frames/<name>/0000.jpg…) with optional speed + offset, clamped/looped. */
export const FrameSeq: React.FC<{
  name: string; count: number; start?: number; speed?: number; loop?: boolean; map?: (f: number) => number;
  style?: React.CSSProperties; fit?: 'cover' | 'contain';
}> = ({ name, count, start = 0, speed = 1, loop = false, map, style, fit = 'cover' }) => {
  const f = useCurrentFrame();
  let idx = map ? map(f) : start + f * speed;
  idx = Math.floor(idx);
  if (loop) {
    // ping-pong so loops never visibly jump
    const period = (count - 1) * 2;
    const m = ((idx % period) + period) % period;
    idx = m < count ? m : period - m;
  }
  idx = Math.max(0, Math.min(count - 1, idx));
  return (
    <Img
      src={staticFile(`frames/${name}/${pad(idx)}.jpg`)}
      style={{ width: '100%', height: '100%', objectFit: fit, display: 'block', ...style }}
    />
  );
};

/** Desktop browser chrome matching the poster: traffic lights, back/forward, url pill. */
export const BrowserWindow: React.FC<{
  width: number; url?: string; children: React.ReactNode; glow?: number; style?: React.CSSProperties; aspect?: number;
}> = ({ width, url = 'tech-iitb.org', children, glow = 1, style, aspect = 16 / 9 }) => {
  const s = width / 1000; // chrome scales with window
  const barH = 64 * s;
  const contentH = width / aspect;
  return (
    <div
      style={{
        width, height: contentH + barH, borderRadius: 26 * s, overflow: 'hidden', position: 'relative',
        background: '#07050c',
        border: `${Math.max(2, 2.5 * s)}px solid rgba(214,200,255,${0.32 * glow})`,
        boxShadow: `0 0 ${40 * s}px ${alpha('#8b5cf6', 0.35 * glow)}, 0 ${50 * s}px ${120 * s}px -${30 * s}px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,255,255,0.12)`,
        ...style,
      }}
    >
      <div style={{ height: barH, display: 'flex', alignItems: 'center', gap: 14 * s, padding: `0 ${26 * s}px`, background: 'linear-gradient(180deg,#17131f,#100c17)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
          <div key={c} style={{ width: 18 * s, height: 18 * s, borderRadius: '50%', background: c }} />
        ))}
        <div style={{ marginLeft: 20 * s, color: 'rgba(255,255,255,0.5)', fontSize: 26 * s, fontFamily: FONT_BODY }}>←&nbsp;&nbsp;→</div>
        <div style={{ marginLeft: 16 * s, height: 40 * s, borderRadius: 20 * s, padding: `0 ${22 * s}px`, display: 'flex', alignItems: 'center', gap: 12 * s, background: 'rgba(255,255,255,0.06)', color: '#ece8f8', fontFamily: FONT_BODY, fontWeight: 500, fontSize: 24 * s, letterSpacing: '0.01em' }}>
          <span style={{ opacity: 0.6, fontSize: 20 * s }}>⌁</span>{url}
        </div>
      </div>
      <div style={{ position: 'relative', width: '100%', height: contentH, overflow: 'hidden' }}>{children}</div>
    </div>
  );
};

/** Poster-style neon ellipse ring: many hairline ellipses with a blue→violet→orchid gradient and soft bloom. */
export const NeonRings: React.FC<{
  cx: number; cy: number; rx: number; ry: number; rot?: number; lines?: number; spread?: number;
  draw?: number; spin?: number; opacity?: number; id: string; width?: number; height?: number;
}> = ({ cx, cy, rx, ry, rot = -18, lines = 14, spread = 26, draw = 1, spin = 0, opacity = 1, id, width = 1080, height = 1920 }) => {
  const els = Array.from({ length: lines }, (_, i) => {
    const t = i / Math.max(1, lines - 1);
    const k = Math.sin(t * Math.PI); // bulge in the middle lines
    const rxi = rx + (t - 0.5) * spread * 2;
    const ryi = ry + (t - 0.5) * spread * 0.9 + k * 6;
    const circ = Math.PI * (3 * (rxi + ryi) - Math.sqrt((3 * rxi + ryi) * (rxi + 3 * ryi)));
    const dash = circ * draw;
    return (
      <ellipse key={i} cx={cx} cy={cy} rx={rxi} ry={ryi} fill="none"
        stroke={`url(#${id}-g)`} strokeWidth={i % 4 === 0 ? 2.2 : 1.2} strokeOpacity={0.35 + 0.65 * k}
        strokeDasharray={`${dash} ${circ}`} strokeDashoffset={-spin * circ - i * 3}
        transform={`rotate(${rot} ${cx} ${cy})`} />
    );
  });
  return (
    <svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0, opacity, overflow: 'visible' }}>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#5a6bff" />
          <stop offset="0.45" stopColor="#8b5cf6" />
          <stop offset="0.75" stopColor="#c084fc" />
          <stop offset="1" stopColor="#f0d5ff" />
        </linearGradient>
        <filter id={`${id}-bloom`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g filter={`url(#${id}-bloom)`}>{els}</g>
    </svg>
  );
};

/** Kinetic caption: lines rise + unblur, word by word. Readable sizes per aesthetic rule Q11 (≥56px). */
export const Caption: React.FC<{
  lines: { text: string; grad?: string; size?: number; weight?: number; color?: string }[];
  start?: number; top: number; align?: 'left' | 'center'; left?: number; each?: number; exitAt?: number;
}> = ({ lines, start = 0, top, align = 'left', left = 80, each = 3, exitAt }) => {
  const f = useCurrentFrame();
  let w = 0;
  const out = exitAt !== undefined ? ramp(f, exitAt, 8, EASE.exit) : 0;
  return (
    <div style={{ position: 'absolute', top, left: align === 'center' ? 0 : left, right: align === 'center' ? 0 : 60, textAlign: align, opacity: 1 - out, transform: `translateY(${-30 * out}px)` }}>
      {lines.map((ln, li) => (
        <div key={li} style={{ fontFamily: FONT_DISPLAY, fontWeight: ln.weight ?? 800, fontSize: ln.size ?? 92, lineHeight: 1.02, letterSpacing: '-0.035em', color: ln.color ?? C.ink, whiteSpace: 'pre' }}>
          {ln.text.split(' ').map((word, wi) => {
            const t = ramp(f, start + (w++) * each, 16, EASE.snappy);
            return (
              <span key={wi} style={{ display: 'inline-block', opacity: t, transform: `translateY(${mix(0.45, 0, t)}em)`, filter: t < 0.98 ? `blur(${(1 - t) * 14}px)` : undefined, marginRight: '0.24em' }}>
                <span style={ln.grad ? { backgroundImage: ln.grad, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' } : undefined}>{word}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Small "NEW" pill in site chip style, pops in with overshoot. */
export const NewPill: React.FC<{ at: number; top: number; left: number; label?: string }> = ({ at, top, left, label = 'NEW' }) => {
  const f = useCurrentFrame();
  const t = ramp(f, at, 14, EASE.overshoot);
  return (
    <div style={{ position: 'absolute', top, left, transform: `scale(${t})`, transformOrigin: 'left center', padding: '10px 22px', borderRadius: 999, background: 'linear-gradient(90deg,#6a7bff,#a855f7)', color: 'white', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 34, letterSpacing: '0.12em', boxShadow: '0 0 30px rgba(139,92,246,0.6)' }}>
      {label}
    </div>
  );
};

export const Logo: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <Img src={staticFile('brand/itc-logo.png')} style={{ position: 'absolute', ...style }} />
);
export const WebTeamLogo: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <Img src={staticFile('brand/webteam.png')} style={{ position: 'absolute', mixBlendMode: 'screen', ...style }} />
);

export const Black: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>{children}</AbsoluteFill>
);

/** Subtle film grain-free vignette to unify plates. */
export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.7 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', background: `radial-gradient(ellipse 80% 60% at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,${strength}) 100%)` }} />
);

/** Shows a region (in 1x CSS px of the captured page) of a 2x still, scaled to `width`. Crisp: source is 2x. */
export const Crop: React.FC<{ src: string; imgW: number; imgH: number; x: number; y: number; w: number; h: number; width: number; style?: React.CSSProperties; radius?: number }> = ({ src, imgW, imgH, x, y, w, h, width, style, radius = 0 }) => {
  const k = width / w;
  return (
    <div style={{ width, height: h * k, overflow: 'hidden', position: 'relative', borderRadius: radius, ...style }}>
      <Img src={staticFile(src)} style={{ position: 'absolute', left: -x * k, top: -y * k, width: imgW * k, height: imgH * k, maxWidth: 'none' }} />
    </div>
  );
};
