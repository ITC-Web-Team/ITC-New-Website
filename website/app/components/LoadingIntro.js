'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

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

// ── Sprite ──────────────────────────────────────────────────────────────────
// Original pixel-art mascot: an ITC student with a messy white mop of hair, a
// chunky VR headset with a glowing purple visor, and a black ITC hoodie whose
// lightbulb logo lights up (along with the visor) when he charges.
const PALETTE = {
  K: '#2b2142', // outline (dark violet so the black hoodie still reads on the dark backdrop)
  H: '#f4f2fa', // hair (white)
  h: '#c9c3dc', // hair shadow
  F: '#f1c7a5', // skin
  f: '#d9a583', // skin shade
  M: '#b45f5f', // mouth
  V: '#1d1830', // VR headset shell
  v: '#5b21b6', // visor glass
  G: '#8b5cf6', // visor light strip
  W: '#ffffff', // visor glint
  B: '#16121f', // hoodie (black)
  b: '#0c0a12', // hoodie shade
  L: '#e5e7eb', // drawstrings
  Y: '#8b5cf6', // ITC lightbulb logo (unlit)
  N: '#a1a1aa', // lightbulb base
  D: '#221d2e', // trousers
  E: '#e5e7eb', // shoes
};

// 18 columns x 21 rows. '.' is transparent.
const HEAD = (glint) => [
  '.....K..KK.K......',
  '....KHKKHHKHK.....',
  '...KHHHHHHHHHKK...',
  '..KHHHhHHHHHhHHK..',
  '..KHHHHHHHHHHHHK..',
  '.KHHVVVVVVVVVVHHK.',
  glint ? '.KHVvGWGGGGGGvVHK.' : '.KHVvGGGGGGGGvVHK.',
  '.KHVVVVVVVVVVVVHK.',
  '..KhFFFFMMFFFFhK..',
  '...KfFFFFFFFFfK...',
  '....KBBKKKKBBK....',
]

const LEGS = [
  '..KKBBBBBBBBBBKK..',
  '....KDDDKKDDDK....',
  '....KDDDKKDDDK....',
  '...KEEEEK.KEEEEK..',
];

// Arms down.
const FRAME_IDLE = [
  ...HEAD(false),
  '..KBBBBLBBLBBBBK..',
  '.KBBBBBLBBLBBBBBK.',
  '.KBbBBBBYYBBBBbBK.',
  '.KBbBBBBYYBBBBbBK.',
  '.KBbBBBBNNBBBBbBK.',
  '.KFKBBBBBBBBBBKFK.',
  ...LEGS,
];

// Arm swung out to the side.
const FRAME_RAISE = [
  ...HEAD(false),
  '..KBBBBLBBLBBBBK..',
  'FBBBBBBLBBLBBBBBK.',
  '.KKbBBBBYYBBBBbBK.',
  '.KBbBBBBYYBBBBbBK.',
  '.KBbBBBBNNBBBBbBK.',
  '..KBBBBBBBBBBBKFK.',
  ...LEGS,
];

// Arm raised beside his head, fingers up for the snap; the visor glints.
const FRAME_POSE = (() => {
  const head = HEAD(true);
  head[3] = 'FF' + head[3].slice(2);
  head[4] = 'FF' + head[4].slice(2);
  // Sleeve runs up the left side; keep an outline between sleeve and hair.
  for (let r = 5; r <= 10; r += 1) {
    head[r] = head[r][1] === 'K' ? 'KBK' + head[r].slice(3) : 'KB' + head[r].slice(2);
  }
  return [
    ...head,
    'KBKBBBBLBBLBBBBK..',
    'KBBBBBBLBBLBBBBBK.',
    '.KKbBBBBYYBBBBbBK.',
    '.KBbBBBBYYBBBBbBK.',
    '.KBbBBBBNNBBBBbBK.',
    '..KBBBBBBBBBBBKFK.',
    ...LEGS,
  ];
})();

const FRAMES = { idle: FRAME_IDLE, raise: FRAME_RAISE, pose: FRAME_POSE };
const COLS = 18;
const ROWS = FRAME_IDLE.length;
const PX = 12; // size of one sprite pixel on screen

function Sprite({ frame, bulbLit }) {
  const rows = FRAMES[frame];
  const rects = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < COLS; x += 1) {
      const c = row[x];
      if (!c || c === '.') continue;
      let fill = PALETTE[c];
      if (bulbLit && c === 'Y') fill = '#f5f3ff';
      if (bulbLit && c === 'G') fill = '#ddd6fe';
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={fill} />);
    }
  });
  return (
    <svg
      width={COLS * PX}
      height={ROWS * PX}
      viewBox={`0 0 ${COLS} ${ROWS}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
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
        style={{ imageRendering: 'pixelated' }}
      />
    );
  }
  return <Sprite frame={frame} bulbLit={charging} />;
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
            {!customSprite && (
              <span
                className={`pointer-events-none absolute left-1/2 top-[150px] h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-300/50 blur-xl transition-opacity duration-300 ${
                  charging ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
            <span
              className={`pointer-events-none absolute rounded-full blur-2xl transition-opacity duration-300 ${
                customSprite
                  ? 'left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 bg-violet-400/60'
                  : '-left-3 top-3 h-14 w-14 bg-violet-300 blur-lg'
              } ${charging ? 'intro-charge opacity-100' : 'opacity-0'}`}
            />
            <Character custom={customSprite} frame={frame} charging={charging} />
          </div>

          {/* Water surface */}
          <div className="relative mt-10 flex justify-center">
            <div className="absolute left-1/2 top-0 h-px w-[min(70vw,34rem)] -translate-x-1/2 bg-gradient-to-r from-transparent via-violet-300/40 to-transparent" />
            <div className="pointer-events-none absolute left-1/2 top-0 h-24 w-[min(80vw,40rem)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.18),transparent_70%)]" />
            {/* Ripples spreading out under the character */}
            <span className="intro-ripple absolute left-1/2 top-0 h-3 w-40 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-violet-300/40" />
            <span className="intro-ripple intro-ripple-2 absolute left-1/2 top-0 h-3 w-40 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-violet-300/30" />

            {/* Reflection: mirrored, faded and gently wobbling */}
            <div
              aria-hidden="true"
              className="intro-reflection pointer-events-none relative opacity-30"
              style={{
                WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 70%)',
                maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 70%)',
              }}
            >
              <div className={charging && !bursting ? '' : 'intro-float-mirror'}>
                <div style={{ transform: 'scaleY(-1)', filter: 'blur(0.6px) saturate(1.2)' }}>
                  <Character custom={customSprite} frame={frame} charging={charging} />
                </div>
              </div>
            </div>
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
