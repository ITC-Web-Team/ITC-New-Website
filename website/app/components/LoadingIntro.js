'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/**
 * Loading intro shown once per full page load.
 *
 *  1. "appear"  – the ITC robot (CRT head, bulb antenna, ITC chest screen) floats in.
 *  2. "raise"   – it lifts its arm.
 *  3. "charge"  – claw, antenna bulb and ITC chest screen charge with light.
 *  4. "burst"   – a purple starfield bursts out from the hand and fills the screen,
 *                 the ITC logo glows in the middle.
 *  5. "fade"    – the whole overlay fades away to reveal the site.
 *
 * Click, tap or any key skips straight to the fade. Users who prefer reduced
 * motion get a short fade only.
 */

// ── Robot ───────────────────────────────────────────────────────────────────
// Original pixel-art robot: a CRT-monitor head with scanlines, mismatched neon
// eyes and a zig-zag grin, a lightning-bolt antenna topped with the ITC
// lightbulb, exposed neon wires, claw arms, a chest screen that spells ITC, and
// a hover thruster with a flickering flame. The sprite is rasterised from simple
// shapes onto a 40x48 grid; every shape gets a one-pixel outline.
const COLS = 40;
const ROWS = 48;
const PX = 5; // on-screen size of one sprite pixel

const RC = {
  outline: '#1a1030',
  shell: '#7c3aed',
  shellHi: '#c4b5fd',
  shellMid: '#a78bfa',
  shellShade: '#4c1d95',
  metal: '#a1a1b5',
  metalHi: '#e4e4ee',
  metalDark: '#5b5b73',
  screen: '#0b0618',
  scan: '#160d2c',
  cyan: '#67e8f9',
  magenta: '#f0abfc',
  white: '#ffffff',
  bulb: '#fde047',
  bulbLit: '#fffbe6',
  itc: '#a78bfa',
  itcLit: '#f5f3ff',
};

const ellipse = (cx, cy, rx, ry) => (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
const box = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const anyOf = (...tests) => (x, y) => tests.some((t) => t(x, y));

// 3x5 pixel letters for the chest screen.
const GLYPHS = {
  I: ['###', '.#.', '.#.', '.#.', '###'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  C: ['###', '#..', '#..', '#..', '###'],
};

function buildRobot(frame, lit) {
  const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  const draw = (test, color, outline = true) => {
    const cells = [];
    for (let y = 0; y < ROWS; y += 1) for (let x = 0; x < COLS; x += 1) if (test(x, y)) cells.push([x, y]);
    const inShape = new Set(cells.map(([x, y]) => y * COLS + x));
    if (outline) {
      for (const [x, y] of cells) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < COLS && ny < ROWS && !inShape.has(ny * COLS + nx)) grid[ny][nx] = RC.outline;
        }
      }
    }
    for (const [x, y] of cells) grid[y][x] = typeof color === 'function' ? color(x, y) : color;
  };
  const dot = (x, y, c) => { if (x >= 0 && y >= 0 && x < COLS && y < ROWS) grid[y][x] = c; };
  const shellShade = (x0, y0, x1, y1) => (x, y) => {
    if (y <= y0 + 1 || x <= x0 + 1) return RC.shellHi;
    if (y >= y1 - 1 || x >= x1 - 1) return RC.shellShade;
    return (x + y) % 9 === 0 ? RC.shellMid : RC.shell;
  };

  // Hover thruster (the flame is a separate flickering layer)
  draw(box(15, 41, 24, 42), (x) => (x <= 16 ? RC.metalHi : x >= 23 ? RC.metalDark : RC.metal));
  draw(box(17, 43, 22, 43), RC.metalDark);

  // Torso with a chest screen that spells ITC
  draw((x, y) => box(10, 29, 29, 40)(x, y) && !((x === 10 || x === 29) && (y === 29 || y === 40)), shellShade(10, 29, 29, 40));
  draw(box(13, 31, 26, 37), (x, y) => (y % 2 ? RC.scan : RC.screen), false);
  ['I', 'T', 'C'].forEach((ch, i) => {
    GLYPHS[ch].forEach((row, gy) => {
      [...row].forEach((px, gx) => { if (px === '#') dot(14 + i * 4 + gx, 32 + gy, lit ? RC.itcLit : RC.itc); });
    });
  });
  for (let x = 14; x <= 25; x += 2) dot(x, 39, RC.shellShade); // vent

  // Shoulder pads with rivets
  draw(ellipse(9.5, 31, 2.8, 2.6), RC.shellMid);
  draw(ellipse(30.5, 31, 2.8, 2.6), RC.shellMid);
  dot(9, 31, RC.metalHi);
  dot(30, 31, RC.metalHi);

  // Right claw arm (always down)
  draw(box(31, 33, 33, 37), (x) => (x === 33 ? RC.metalDark : RC.metal));
  draw(anyOf(box(30, 38, 34, 38), box(30, 39, 30, 40), box(34, 39, 34, 40)), RC.metalDark);
  // Left claw arm for idle / raise
  if (frame === 'idle') {
    draw(box(6, 33, 8, 37), (x) => (x === 6 ? RC.metalDark : RC.metal));
    draw(anyOf(box(5, 38, 9, 38), box(5, 39, 5, 40), box(9, 39, 9, 40)), RC.metalDark);
  } else if (frame === 'raise') {
    draw(box(2, 31, 8, 33), (x, y) => (y === 33 ? RC.metalDark : RC.metal));
    draw(anyOf(box(1, 30, 1, 34), box(0, 30, 0, 30), box(0, 34, 0, 34)), RC.metalDark);
  }

  // Accordion neck
  draw(box(16, 27, 23, 28), (x, y) => (y === 27 ? RC.metalHi : RC.metalDark));

  // Exposed neon wires from head to shoulders
  [[11, 27], [10, 28], [9, 29]].forEach(([x, y]) => dot(x, y, RC.magenta));
  [[28, 27], [29, 28], [30, 29]].forEach(([x, y]) => dot(x, y, RC.cyan));

  // Ears: radar dish on the left, spiky aerial on the right
  draw(ellipse(4.5, 17.5, 2.2, 3.2), (x) => (x <= 3 ? RC.metalHi : RC.metal));
  draw(box(33, 16, 34, 20), RC.metal);
  draw(anyOf(box(35, 14, 35, 15), box(36, 12, 36, 13)), RC.magenta);

  // CRT head
  draw((x, y) => box(7, 10, 32, 26)(x, y) && !((x <= 8 || x >= 31) && (y === 10 || y === 26)), shellShade(7, 10, 32, 26));
  [[9, 12], [30, 12], [9, 24], [30, 24]].forEach(([x, y]) => dot(x, y, RC.metalHi));
  draw(box(10, 13, 29, 23), (x, y) => (y % 2 ? RC.scan : RC.screen), false);

  // Mismatched neon eyes
  draw((x, y) => ellipse(15, 17.5, 3.4, 3.4)(x, y) && !ellipse(15, 17.5, 1.8, 1.8)(x, y), RC.cyan, false);
  dot(14, 16, RC.white); dot(15, 17, RC.white);
  draw(ellipse(25, 17, 2.1, 2.1), RC.magenta, false);
  dot(25, 16, RC.white);
  if (frame === 'pose') { dot(11, 14, RC.white); dot(12, 14, RC.white); }

  // Zig-zag grin (wider when he snaps)
  const [m0, m1] = frame === 'pose' ? [16, 27] : [18, 26];
  for (let x = m0; x <= m1; x += 1) dot(x, 21 + (x % 2), RC.magenta);

  // Lightning-bolt antenna with the ITC lightbulb on top
  [[20, 9], [19, 8], [20, 7]].forEach(([x, y]) => dot(x, y, RC.metalHi));
  draw(box(19, 5, 20, 6), (x, y) => (y === 5 ? RC.metal : RC.metalDark));
  draw(ellipse(20, 2.6, 2.4, 2.4), (x, y) => (x <= 18 && y <= 2 ? RC.white : lit ? RC.bulbLit : RC.bulb));

  // Raised claw for the snap, in front of the head
  if (frame === 'pose') {
    draw(box(3, 12, 5, 30), (x) => (x === 3 ? RC.metalDark : RC.metal));
    draw(anyOf(box(2, 11, 6, 11), box(2, 9, 2, 10), box(6, 9, 6, 10)), RC.metalDark);
  }

  return grid;
}

function PixelRobot({ frame, lit }) {
  const rects = useMemo(() => {
    const out = [];
    buildRobot(frame, lit).forEach((row, y) => {
      let x = 0;
      while (x < COLS) {
        const c = row[x];
        if (!c) { x += 1; continue; }
        let end = x;
        while (end + 1 < COLS && row[end + 1] === c) end += 1;
        out.push(<rect key={`${x}-${y}`} x={x} y={y} width={end - x + 1.02} height={1.02} fill={c} />);
        x = end + 1;
      }
    });
    return out;
  }, [frame, lit]);

  return (
    <svg width={COLS * PX} height={ROWS * PX} viewBox={`0 0 ${COLS} ${ROWS}`} shapeRendering="crispEdges" aria-hidden="true" style={{ overflow: 'visible' }}>
      {/* Neon glow from the eyes and chest screen */}
      <circle cx="15" cy="17.5" r="5" fill="#67e8f9" opacity="0.18" style={{ filter: 'blur(1.5px)' }} />
      <circle cx="25" cy="17" r="3.5" fill="#f0abfc" opacity="0.18" style={{ filter: 'blur(1.5px)' }} />
      {lit && (
        <>
          <circle cx="20" cy="2.6" r="6" fill="#fde68a" opacity="0.45" style={{ filter: 'blur(2px)' }} />
          <circle cx="20" cy="34" r="7" fill="#c4b5fd" opacity="0.35" style={{ filter: 'blur(2px)' }} />
          {frame === 'pose' && (
            <circle cx="4" cy="9" r="5" fill="#ddd6fe" className="intro-charge" style={{ filter: 'blur(1.6px)', transformBox: 'fill-box', transformOrigin: 'center' }} />
          )}
        </>
      )}
      {rects}
      {/* Flickering thruster flame: two shapes alternate */}
      <g className="intro-flame-a" shapeRendering="crispEdges">
        <rect x="17" y="44" width="6" height="1" fill="#8b5cf6" />
        <rect x="18" y="45" width="4" height="1" fill="#f0abfc" />
        <rect x="19" y="46" width="2" height="1" fill="#ffffff" />
        <rect x="19" y="44" width="2" height="1" fill="#ffffff" />
      </g>
      <g className="intro-flame-b" shapeRendering="crispEdges">
        <rect x="17" y="44" width="6" height="1" fill="#a78bfa" />
        <rect x="18" y="45" width="4" height="2" fill="#8b5cf6" />
        <rect x="19" y="45" width="2" height="1" fill="#f0abfc" />
        <rect x="19" y="47" width="2" height="1" fill="#c4b5fd" />
        <rect x="19" y="44" width="2" height="1" fill="#ffffff" />
      </g>
    </svg>
  );
}

const FRAME_NAMES = ['idle', 'raise', 'pose'];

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
  // All poses are stacked and crossfaded, so pose changes glide instead of snapping.
  return (
    <div className="relative" style={{ width: COLS * PX, height: ROWS * PX }}>
      {FRAME_NAMES.map((name) => (
        <div
          key={name}
          className="absolute inset-0 transition-opacity duration-300 ease-out"
          style={{ opacity: name === frame ? 1 : 0 }}
        >
          <PixelRobot frame={name} lit={charging} />
        </div>
      ))}
    </div>
  );
}

// ── Sequence ────────────────────────────────────────────────────────────────
const TIMELINE = [
  ['appear', 0],
  ['raise', 1100],
  ['charge', 1600],
  ['burst', 2700],
  ['fade', 4500],
  ['done', 5400],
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
      className={`intro-root fixed inset-0 z-[9000] cursor-pointer overflow-hidden bg-[#07040d] transition-opacity duration-[900ms] ease-in-out ${
        stage === 'fade' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* The void: starry purple space that bursts out from the raised hand */}
      <div
        className="intro-void absolute inset-0"
        style={{
          clipPath: bursting ? 'circle(150vmax at 50% 50%)' : 'circle(0px at 50% 50%)',
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,#150a2b_0%,#0c0619_40%,#07040d_75%,#050309_100%)]" />
        <div className="intro-nebula absolute inset-[-20%] opacity-40 bg-[radial-gradient(circle_at_30%_35%,rgba(167,139,250,0.28),transparent_35%),radial-gradient(circle_at_72%_60%,rgba(217,70,239,0.18),transparent_38%),radial-gradient(circle_at_55%_80%,rgba(59,130,246,0.14),transparent_40%)]" />
        {bursting && <Starfield />}
        <div className="intro-ring absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-300/20" />
        <div className="intro-ring intro-ring-2 absolute left-1/2 top-1/2 h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-300/10" />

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

      {/* Character, centred on screen, floating above calm dark water */}
      <div
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ease-out ${
          bursting ? 'scale-90 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div className={stage === 'appear' ? 'intro-pop' : ''}>
          {/* Character (floats gently; pulses softly while charging) */}
          <div className={`relative flex justify-center ${charging && !bursting ? 'intro-pulse' : 'intro-float'}`}>
            {customSprite && (
              <span
                className={`pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-400/50 blur-2xl transition-opacity duration-500 ${
                  charging ? 'intro-charge opacity-100' : 'opacity-0'
                }`}
              />
            )}
            <Character custom={customSprite} frame={frame} charging={charging} />
          </div>

          {/* Water line and a calm, still reflection below (absolutely placed so
              the character itself stays centred) */}
          <div className="absolute left-1/2 top-full mt-6 flex -translate-x-1/2 justify-center">
            <div className="absolute left-1/2 top-0 h-px w-[min(70vw,34rem)] -translate-x-1/2 bg-gradient-to-r from-transparent via-violet-200/30 to-transparent" />
            <div
              aria-hidden="true"
              className="pointer-events-none relative opacity-20"
              style={{
                WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 65%)',
                maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9), transparent 65%)',
              }}
            >
              <div className={charging && !bursting ? '' : 'intro-float-mirror'}>
                <div style={{ transform: 'scaleY(-1)', filter: 'blur(0.5px)' }}>
                  <Character custom={customSprite} frame={frame} charging={charging} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Flash when the void bursts out */}
      <div
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(221,214,254,0.45),rgba(139,92,246,0.15)_35%,transparent_65%)] ${bursting ? 'intro-flash' : 'opacity-0'}`}
      />

      <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs text-violet-200/45">
        Click or press any key to skip
      </p>
    </div>
  );
}
