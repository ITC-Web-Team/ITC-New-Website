'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/**
 * Loading intro shown once per full page load.
 *
 *  1. "appear"  – the ITC mascot (white hair, VR headset, black hoodie) pops in.
 *  2. "raise"   – it lifts its arm.
 *  3. "charge"  – his hand, visor and hoodie logo charge with light.
 *  4. "burst"   – a purple starfield bursts out from the hand and fills the screen,
 *                 the ITC logo glows in the middle.
 *  5. "fade"    – the whole overlay fades away to reveal the site.
 *
 * Click, tap or any key skips straight to the fade. Users who prefer reduced
 * motion get a short fade only.
 */

// ── Mascot ──────────────────────────────────────────────────────────────────
// Original chibi pixel-art mascot: an ITC student with a fluffy mop of white
// hair, a VR headset with a glowing purple visor, and a black ITC hoodie with a
// lightbulb logo. The sprite is rasterised from simple shapes onto a 40x48
// grid; every shape gets a one-pixel outline so the pixel art reads crisply.
const SPRITE_W = 40;
const SPRITE_H = 48;
const SPRITE_PX = 5; // on-screen size of one sprite pixel

const COL = {
  outline: '#2a1f40',
  hair: '#eceaf6',
  hairHi: '#ffffff',
  hairShade: '#bdb5d6',
  skin: '#f3cdb0',
  skinShade: '#dfae8f',
  blush: '#f0a0a6',
  mouth: '#7a3b45',
  shell: '#211a36',
  shellHi: '#3b2f5e',
  visor: '#5b21b6',
  visorHi: '#7c3aed',
  strip: '#a78bfa',
  stripLit: '#f5f3ff',
  glint: '#ffffff',
  hoodie: '#1b1626',
  hoodieShade: '#100c18',
  hoodieHi: '#2b2340',
  string: '#e9e6f2',
  logo: '#8b5cf6',
  logoLit: '#f5f3ff',
  bulbBase: '#a1a1aa',
  trousers: '#2a2338',
  shoe: '#f1eff7',
  sole: '#a59fbb',
};

// Shape tests on pixel centres.
const ellipse = (cx, cy, rx, ry) => (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
const rect = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const any = (...tests) => (x, y) => tests.some((t) => t(x, y));

function buildSprite(frame, lit) {
  const grid = Array.from({ length: SPRITE_H }, () => Array(SPRITE_W).fill(null));

  // Fill a shape; with an outline, every empty 4-neighbour becomes outline colour.
  const draw = (test, color, outline = true) => {
    const cells = [];
    for (let y = 0; y < SPRITE_H; y += 1) for (let x = 0; x < SPRITE_W; x += 1) if (test(x, y)) cells.push([x, y]);
    const inShape = new Set(cells.map(([x, y]) => y * SPRITE_W + x));
    if (outline) {
      for (const [x, y] of cells) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < SPRITE_W && ny < SPRITE_H && !inShape.has(ny * SPRITE_W + nx)) {
            grid[ny][nx] = COL.outline;
          }
        }
      }
    }
    for (const [x, y] of cells) grid[y][x] = typeof color === 'function' ? color(x, y) : color;
  };
  const dot = (x, y, color) => { grid[y][x] = color; };

  // Legs and sneakers
  draw(any(rect(14, 39, 18, 44), rect(21, 39, 25, 44)), (x) => (x === 18 || x === 25 ? COL.hoodieShade : COL.trousers));
  draw(rect(12, 44, 18, 46), (x, y) => (y === 46 ? COL.sole : COL.shoe));
  draw(rect(21, 44, 27, 46), (x, y) => (y === 46 ? COL.sole : COL.shoe));

  // Hoodie body
  draw(
    (x, y) => y >= 27 && y <= 39 && x >= 11 && x <= 28 && !(y === 27 && (x < 13 || x > 26)),
    (x, y) => (x <= 12 || x >= 27 ? COL.hoodieShade : y === 28 && x > 13 && x < 26 ? COL.hoodieHi : COL.hoodie),
  );
  // Kangaroo pocket
  draw(rect(15, 35, 24, 37), COL.hoodieShade, false);
  for (let x = 15; x <= 24; x += 1) dot(x, 34, COL.hoodieHi);
  // Neck and hood collar
  draw(rect(18, 25, 21, 27), COL.skinShade, false);
  draw((x, y) => y >= 27 && y <= 28 && x >= 15 && x <= 24 && !(y === 27 && x >= 18 && x <= 21), COL.hoodieShade, false);
  // Drawstrings
  for (let y = 29; y <= 33; y += 1) { dot(15, y, COL.string); dot(24, y, COL.string); }
  // ITC lightbulb logo: round glass on top, narrow neck, grey screw base
  const bulb = lit ? COL.logoLit : COL.logo;
  [[19, 29], [20, 29], [18, 30], [19, 30], [20, 30], [21, 30], [18, 31], [19, 31], [20, 31], [21, 31], [19, 32], [20, 32]]
    .forEach(([x, y]) => dot(x, y, bulb));
  dot(19, 33, COL.bulbBase);
  dot(20, 33, COL.bulbBase);

  // Right arm (always down) and the left arm for idle / raise
  draw(rect(28, 28, 30, 36), (x) => (x === 30 ? COL.hoodieShade : COL.hoodie));
  draw(ellipse(29.5, 38, 1.7, 1.6), COL.skin);
  if (frame === 'idle') {
    draw(rect(9, 28, 11, 36), (x) => (x === 9 ? COL.hoodieShade : COL.hoodie));
    draw(ellipse(10.5, 38, 1.7, 1.6), COL.skin);
  } else if (frame === 'raise') {
    draw(rect(3, 28, 11, 30), (x, y) => (y === 30 ? COL.hoodieShade : COL.hoodie));
    draw(ellipse(2, 29.5, 1.6, 1.8), COL.skin);
  }

  // Head
  draw(ellipse(20, 18.5, 10.2, 8.6), (x, y) => (y >= 24 && (x <= 12 || x >= 27) ? COL.skinShade : COL.skin));

  // Hair: a fluffy mop of round puffs bulging above the head, locks down both
  // sides, a flick out to each side. Each puff gets a shaded underside and a
  // highlight on its upper-left rim so the clumps read separately.
  const puffs = [
    ellipse(11.5, 7.5, 3.8, 3.6),
    ellipse(16.5, 4.6, 3.9, 3.6),
    ellipse(22.5, 3.9, 4.1, 3.6),
    ellipse(28.2, 6.2, 3.8, 3.6),
    ellipse(32.2, 10, 2.6, 2.8),
  ];
  const fringe = (x, y) => ellipse(20, 12, 12.5, 8)(x, y) && y <= 13 + (x % 3 === 0 ? 1 : 0);
  const hair = any(
    fringe,
    ...puffs,
    ellipse(34.5, 6.2, 1.5, 1.3), // flick out to the right
    ellipse(6.8, 10.2, 1.4, 1.3), // flick out to the left
    rect(7, 12, 9, 22),
    rect(30, 12, 32, 22),
    rect(8, 23, 9, 23),
    rect(30, 23, 31, 23),
  );
  draw(hair, (x, y) => (x >= 30 || y >= 12 || (x <= 9 && y >= 10) ? COL.hairShade : COL.hair));
  puffs.forEach((puff) => {
    for (let y = 0; y < SPRITE_H; y += 1) {
      for (let x = 0; x < SPRITE_W; x += 1) {
        if (!puff(x, y)) continue;
        if (!puff(x, y + 1) && hair(x, y + 1) && y < 12) grid[y][x] = COL.hairShade; // underside
        else if (!puff(x - 1, y - 1) && !puff(x, y - 1) && x < 30) grid[y][x] = COL.hairHi; // top rim
      }
    }
  });

  // VR headset: strap, shell, visor, light strip
  draw(rect(6, 15, 33, 16), COL.shell);
  draw((x, y) => rect(10, 13, 29, 19)(x, y) && !((x === 10 || x === 29) && (y === 13 || y === 19)), (x, y) => (y === 13 ? COL.shellHi : COL.shell));
  draw(rect(12, 14, 27, 18), (x, y) => (y === 14 ? COL.visorHi : COL.visor), false);
  draw(rect(13, 16, 26, 16), lit ? COL.stripLit : COL.strip, false);
  if (frame === 'pose') { dot(13, 14, COL.glint); dot(14, 14, COL.glint); }

  // Face below the visor
  dot(13, 21, COL.blush); dot(14, 21, COL.blush); dot(25, 21, COL.blush); dot(26, 21, COL.blush);
  if (frame === 'pose') {
    dot(18, 22, COL.mouth); dot(19, 23, COL.mouth); dot(20, 23, COL.mouth); dot(21, 22, COL.mouth);
  } else {
    dot(19, 23, COL.mouth); dot(20, 23, COL.mouth);
  }

  // Raised arm for the snap, in front of the hair
  if (frame === 'pose') {
    draw(rect(6, 15, 8, 28), (x) => (x === 6 ? COL.hoodieShade : COL.hoodie));
    draw(ellipse(7.5, 13, 1.8, 1.9), COL.skin);
  }

  return grid;
}

/** Turns the pixel grid into SVG rects, merging horizontal runs of one colour. */
function PixelMascot({ frame, lit }) {
  const rects = useMemo(() => {
    const grid = buildSprite(frame, lit);
    const out = [];
    grid.forEach((row, y) => {
      let x = 0;
      while (x < SPRITE_W) {
        const c = row[x];
        if (!c) { x += 1; continue; }
        let end = x;
        while (end + 1 < SPRITE_W && row[end + 1] === c) end += 1;
        out.push(<rect key={`${x}-${y}`} x={x} y={y} width={end - x + 1.02} height={1.02} fill={c} />);
        x = end + 1;
      }
    });
    return out;
  }, [frame, lit]);

  return (
    <svg
      width={SPRITE_W * SPRITE_PX}
      height={SPRITE_H * SPRITE_PX}
      viewBox={`0 0 ${SPRITE_W} ${SPRITE_H}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ overflow: 'visible' }}
    >
      {lit && (
        <>
          <circle cx="20" cy="31.5" r="5" fill="#c4b5fd" opacity="0.35" style={{ filter: 'blur(1.5px)' }} />
          <circle cx="20" cy="16.5" r="11" fill="#a78bfa" opacity="0.18" style={{ filter: 'blur(2px)' }} />
          {frame === 'pose' && (
            <circle cx="7.5" cy="13" r="5" fill="#ddd6fe" className="intro-charge" style={{ filter: 'blur(1.6px)', transformBox: 'fill-box', transformOrigin: 'center' }} />
          )}
        </>
      )}
      {rects}
    </svg>
  );
}

// ── Starfield ───────────────────────────────────────────────────────────────
function Starfield() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let stars = [];
    let raf = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((w * h) / 2600);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() < 0.08 ? 1.2 + Math.random() * 1.4 : 0.3 + Math.random() * 0.9,
        hue: Math.random() < 0.7 ? 270 : Math.random() < 0.5 ? 200 : 320,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.8,
        drift: 0.02 + Math.random() * 0.08,
      }));
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const time = t / 1000;
      for (const s of stars) {
        // Stars drift slowly outward from the centre, like falling into space.
        const dx = s.x - cx;
        const dy = s.y - cy;
        s.x += dx * s.drift * 0.016;
        s.y += dy * s.drift * 0.016;
        if (s.x < -10 || s.x > w + 10 || s.y < -10 || s.y > h + 10) {
          s.x = cx + (Math.random() - 0.5) * 80;
          s.y = cy + (Math.random() - 0.5) * 80;
        }
        const twinkle = 0.45 + 0.55 * Math.sin(time * s.speed + s.phase) ** 2;
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = `hsl(${s.hue} 90% ${s.r > 1.2 ? 92 : 82}%)`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.r > 1.2) {
          ctx.globalAlpha = twinkle * 0.1;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}

// ── Custom sprite slot ─────────────────────────────────────────────────────
// Optional artwork you supply (transparent PNGs work best). The intro checks,
// in order:
//   public/intro/frame-1.png + public/intro/frame-2.png  → idle frame, then pose frame
//   public/intro-sprite.png                              → one still image
// Without any of these files, the built-in pixel-art mascot is used.
const FRAME_SOURCES = ['/intro/frame-1.png', '/intro/frame-2.png'];
const SINGLE_SOURCE = '/intro-sprite.png';

function probe(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 0);
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

/** Returns null (use the built-in mascot), or { idle, pose } image URLs. */
function useCustomSprite() {
  const [sprite, setSprite] = useState(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [f1, f2] = await Promise.all(FRAME_SOURCES.map(probe));
      if (cancelled) return;
      if (f1 && f2) return setSprite({ idle: FRAME_SOURCES[0], pose: FRAME_SOURCES[1] });
      if (await probe(SINGLE_SOURCE)) {
        if (!cancelled) setSprite({ idle: SINGLE_SOURCE, pose: SINGLE_SOURCE });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return sprite;
}

/** The character itself: custom artwork if provided, otherwise the built-in mascot. */
function Character({ custom, frame, charging }) {
  if (custom) {
    return (
      <img
        src={frame === 'idle' ? custom.idle : custom.pose}
        alt=""
        className="relative block h-64 w-auto max-w-[70vw] object-contain"
      />
    );
  }
  return <PixelMascot frame={frame} lit={charging} />;
}

// ── Sequence ────────────────────────────────────────────────────────────────
const TIMELINE = [
  ['appear', 0],
  ['raise', 1000],
  ['charge', 1350],
  ['burst', 2350],
  ['fade', 4100],
  ['done', 4800],
];

export default function LoadingIntro() {
  const [stage, setStage] = useState('appear');
  const timers = useRef([]);
  const customSprite = useCustomSprite();

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const skip = useCallback(() => {
    clearTimers();
    setStage((s) => (s === 'done' ? s : 'fade'));
    timers.current.push(setTimeout(() => setStage('done'), 600));
  }, []);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      timers.current.push(setTimeout(() => setStage('fade'), 0));
      timers.current.push(setTimeout(() => setStage('done'), 500));
      return clearTimers;
    }
    TIMELINE.forEach(([name, at]) => {
      if (at > 0) timers.current.push(setTimeout(() => setStage(name), at));
    });
    return clearTimers;
  }, []);

  useEffect(() => {
    if (stage === 'done' || stage === 'fade') return undefined;
    window.addEventListener('keydown', skip);
    return () => window.removeEventListener('keydown', skip);
  }, [stage, skip]);

  if (stage === 'done') return null;

  const order = ['appear', 'raise', 'charge', 'burst', 'fade'];
  const reached = (name) => order.indexOf(stage) >= order.indexOf(name);
  const frame = stage === 'appear' ? 'idle' : stage === 'raise' ? 'raise' : 'pose';
  const charging = reached('charge');
  const bursting = reached('burst');

  return (
    <div
      role="status"
      aria-label="Loading the Institute Technical Council website"
      onClick={skip}
      className={`intro-root fixed inset-0 z-[9000] cursor-pointer overflow-hidden bg-[#07040d] transition-opacity duration-700 ease-out ${
        stage === 'fade' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Soft purple glow behind the mascot */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(109,40,217,0.22),transparent_45%)]" />

      {/* The void: starry purple space that bursts out from the raised hand */}
      <div
        className="intro-void absolute inset-0"
        style={{
          clipPath: bursting ? 'circle(150vmax at 50% 46%)' : 'circle(0px at 50% 46%)',
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,#2e1065_0%,#1a0b3a_35%,#0b0618_70%,#05030a_100%)]" />
        <div className="intro-nebula absolute inset-[-20%] bg-[radial-gradient(circle_at_30%_35%,rgba(167,139,250,0.28),transparent_35%),radial-gradient(circle_at_72%_60%,rgba(217,70,239,0.18),transparent_38%),radial-gradient(circle_at_55%_80%,rgba(59,130,246,0.14),transparent_40%)]" />
        {bursting && <Starfield />}
        <div className="intro-ring absolute left-1/2 top-[46%] h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-300/20" />
        <div className="intro-ring intro-ring-2 absolute left-1/2 top-[46%] h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-300/10" />

        {/* ITC logo glows in the middle of the void */}
        <img
          src="/itc-logo.png"
          alt=""
          className={`absolute left-1/2 top-1/2 w-56 -translate-x-1/2 -translate-y-1/2 transition-all delay-500 duration-700 ease-out ${
            bursting ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
          }`}
          style={{ filter: 'drop-shadow(0 0 24px rgba(167,139,250,0.55))' }}
        />
      </div>

      {/* Character floating above a dark water surface, with its reflection */}
      <div
        className={`absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ${
          bursting ? 'scale-75 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div className={stage === 'appear' ? 'intro-pop' : ''}>
          {/* Character (floats up and down) */}
          <div className={`relative flex justify-center ${charging && !bursting ? 'intro-shake' : 'intro-float'}`}>
            {customSprite && (
              <span
                className={`pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-400/60 blur-2xl transition-opacity duration-300 ${
                  charging ? 'intro-charge opacity-100' : 'opacity-0'
                }`}
              />
            )}
            <Character custom={customSprite} frame={frame} charging={charging} />
          </div>

          {/* Water surface */}
          <div className="relative mt-6 flex justify-center">
            <div className="absolute left-1/2 top-0 z-10 h-px w-[min(70vw,34rem)] -translate-x-1/2 bg-gradient-to-r from-transparent via-violet-200/60 to-transparent" />
            <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-[min(80vw,40rem)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.22),transparent_70%)]" />
            {/* Ripples spreading out under the character */}
            <span className="intro-ripple absolute left-1/2 top-0 z-10 h-3 w-40 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-violet-200/45" />
            <span className="intro-ripple intro-ripple-2 absolute left-1/2 top-0 z-10 h-3 w-40 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-violet-200/30" />

            {/* Reflection: mirrored, rippled by an animated wave filter, tinted
                violet and fading with depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none relative opacity-55"
              style={{
                WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95), rgba(0,0,0,0.35) 45%, transparent 80%)',
                maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95), rgba(0,0,0,0.35) 45%, transparent 80%)',
              }}
            >
              <div className={charging && !bursting ? '' : 'intro-float-mirror'}>
                <div style={{ transform: 'scaleY(-1)', filter: 'url(#intro-water)' }}>
                  <Character custom={customSprite} frame={frame} charging={charging} />
                </div>
              </div>
              {/* Light streaks gliding across the water */}
              <span className="intro-shimmer absolute left-[18%] top-[14%] h-[2px] w-12 bg-violet-100/50" />
              <span className="intro-shimmer intro-shimmer-2 absolute left-[52%] top-[30%] h-[2px] w-16 bg-violet-100/40" />
              <span className="intro-shimmer intro-shimmer-3 absolute left-[30%] top-[48%] h-[2px] w-10 bg-violet-100/30" />
            </div>

            {/* Wave filter used by the reflection */}
            <svg width="0" height="0" className="absolute" aria-hidden="true">
              <filter id="intro-water" x="-10%" y="-10%" width="120%" height="120%">
                <feTurbulence type="turbulence" baseFrequency="0.008 0.14" numOctaves="1" seed="3" result="waves">
                  <animate attributeName="baseFrequency" dur="4s" values="0.008 0.14;0.011 0.18;0.008 0.14" repeatCount="indefinite" />
                </feTurbulence>
                <feDisplacementMap in="SourceGraphic" in2="waves" scale="7" xChannelSelector="R" yChannelSelector="B" result="rippled" />
                <feColorMatrix
                  in="rippled"
                  type="matrix"
                  values="0.55 0 0 0 0.10  0 0.45 0 0 0.04  0 0 0.8 0 0.20  0 0 0 1 0"
                />
              </filter>
            </svg>
          </div>
        </div>
      </div>

      {/* Flash when the void bursts out */}
      <div
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(221,214,254,0.9),rgba(139,92,246,0.35)_35%,transparent_70%)] ${bursting ? 'intro-flash' : 'opacity-0'}`}
      />

      <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs text-violet-200/45">
        Click or press any key to skip
      </p>
    </div>
  );
}
