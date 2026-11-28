'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Loading intro shown once per full page load.
 *
 *  1. "appear"  – the ITC bulb-bot pops in and bobs.
 *  2. "raise"   – it lifts its arm.
 *  3. "charge"  – hand and antenna bulb charge with light.
 *  4. "burst"   – a purple starfield bursts out from the hand and fills the screen,
 *                 the ITC logo glows in the middle.
 *  5. "fade"    – the whole overlay fades away to reveal the site.
 *
 * Click, tap or any key skips straight to the fade. Users who prefer reduced
 * motion get a short fade only.
 */

// ── Sprite ──────────────────────────────────────────────────────────────────
// Original pixel-art mascot: a little robot whose antenna is the ITC lightbulb.
const PALETTE = {
  K: '#140b24', // outline
  P: '#6d28d9', // body
  p: '#4c1d95', // body shade
  L: '#c4b5fd', // lavender panel
  S: '#1a0f2e', // visor
  E: '#e9d5ff', // eyes
  M: '#a78bfa', // mouth
  G: '#a1a1aa', // metal
  B: '#facc15', // bulb (unlit)
  W: '#ffffff',
};

// 18 columns x 21 rows. '.' is transparent.
const HEAD_TOP = [
  '........BB........',
  '.......BBBB.......',
  '........GG........',
  '...KKKKKKKKKKKK...',
  '..KLLLLLLLLLLLLK..',
  '..KLSSSSSSSSSSLK..',
];
const EYES_OPEN = '..KLSEESSSSEESLK..';
const EYES_FOCUS = '..KLSSSSSSSSSSLK..';
const EYES_FOCUS_LINE = '..KLEEESSSSEEELK..';

function head(focused) {
  return [
    ...HEAD_TOP,
    focused ? EYES_FOCUS_LINE : EYES_OPEN,
    focused ? EYES_FOCUS : EYES_OPEN,
    '..KLSSSSMMSSSSLK..',
    '..KLLLLLLLLLLLLK..',
    '...KKKKKKKKKKKK...',
  ];
}

const LEGS = [
  '....KPPPKKPPPK....',
  '....KGGGK.KGGGK...',
  '....KKKKK.KKKKK...',
];

// Arms down.
const FRAME_IDLE = [
  ...head(false),
  '.......KGGK.......',
  '...KKKKKKKKKKKK...',
  '..KPPPPPPPPPPPPK..',
  '..KPpPPPLLPPPpPK..',
  '..KPpPLLLLLLPpPK..',
  '..KPpPPPLLPPPpPK..',
  '..KGKPPPPPPPPKGK..',
  ...LEGS,
];

// Left arm lifted out to the side.
const FRAME_RAISE = [
  ...head(false),
  '.......KGGK.......',
  'GG.KKKKKKKKKKKK...',
  'GKPPPPPPPPPPPPPK..',
  '..KPpPPPLLPPPpPK..',
  '...KpPLLLLLLPpPK..',
  '...KpPPPLLPPPpPK..',
  '...KPPPPPPPPPKGK..',
  ...LEGS,
];

// Left arm raised high beside the head, hand up for the snap.
const FRAME_POSE = (() => {
  const rows = [...head(true)];
  // Arm up the left side of the head, hand at the top.
  rows[2] = 'GG......GG........';
  rows[3] = 'GGKKKKKKKKKKKKK...'.slice(0, 2) + rows[3].slice(2);
  for (let r = 4; r <= 10; r += 1) rows[r] = 'KP' + rows[r].slice(2);
  return [
    ...rows,
    'KP.....KGGK.......',
    'KPKKKKKKKKKKKKK...',
    '.KPPPPPPPPPPPPPK..',
    '..KPpPPPLLPPPpPK..',
    '...KpPLLLLLLPpPK..',
    '...KpPPPLLPPPpPK..',
    '...KPPPPPPPPPKGK..',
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
      if (c === 'B' && bulbLit) fill = '#fff7c2';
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
// Without any of these files, the built-in robot is used.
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

/** Returns null (use robot), or { idle, pose } image URLs. */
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

/** The character itself: custom artwork if provided, otherwise the robot. */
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
                className={`pointer-events-none absolute left-1/2 top-0 h-14 w-14 -translate-x-1/2 -translate-y-1/3 rounded-full bg-yellow-200/60 blur-xl transition-opacity duration-300 ${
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
