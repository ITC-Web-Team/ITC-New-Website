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

// ── Mascot ──────────────────────────────────────────────────────────────────
// Original vector mascot: an ITC student with a soft, messy mop of white hair,
// a sleek VR headset with a glowing purple visor, and a black ITC hoodie with
// a lightbulb logo. His left arm swings out and up for the snap, and the visor
// strip, logo and raised hand glow while he charges.
const C = {
  outline: '#3a2d58',
  hair: '#f6f4fb',
  hairShade: '#cfc8e2',
  skin: '#f3cfb1',
  skinShade: '#e2b393',
  blush: '#f4a3a3',
  mouth: '#7a3b3b',
  shell: '#1c1730',
  shellEdge: '#3a2f57',
  strip: '#a78bfa',
  stripLit: '#f5f3ff',
  hoodie: '#17131f',
  hoodieShade: '#0d0a14',
  hoodieEdge: '#2a2338',
  string: '#e9e6f2',
  logo: '#8b5cf6',
  logoLit: '#f5f3ff',
  bulbBase: '#a1a1aa',
  trousers: '#211c2c',
  shoe: '#eceaf3',
  shoeSole: '#b9b4c8',
};

// Arm angles (degrees, around the left shoulder) for each pose.
const ARM_ANGLE = { idle: 10, raise: 78, pose: 162 };

function Mascot({ frame, lit }) {
  const stroke = { stroke: C.outline, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' };
  const armAngle = ARM_ANGLE[frame] ?? ARM_ANGLE.idle;

  return (
    <svg width="220" height="276" viewBox="0 0 220 276" aria-hidden="true" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="mascot-visor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c3aed" />
          <stop offset="0.55" stopColor="#4c1d95" />
          <stop offset="1" stopColor="#2e1065" />
        </linearGradient>
        <linearGradient id="mascot-hoodie" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f1a2b" />
          <stop offset="1" stopColor={C.hoodie} />
        </linearGradient>
        <radialGradient id="mascot-glow">
          <stop offset="0" stopColor="#ede9fe" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#a78bfa" stopOpacity="0.55" />
          <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Legs and sneakers */}
      <rect x="86" y="214" width="20" height="38" rx="7" fill={C.trousers} {...stroke} />
      <rect x="114" y="214" width="20" height="38" rx="7" fill={C.trousers} {...stroke} />
      <path d="M78 252 q0 -10 12 -10 h12 q6 0 6 8 v6 h-30 z" fill={C.shoe} {...stroke} />
      <path d="M142 252 q0 -10 -12 -10 h-12 q-6 0 -6 8 v6 h30 z" fill={C.shoe} {...stroke} />
      <path d="M80 254 h27 M113 254 h27" stroke={C.shoeSole} strokeWidth="3" strokeLinecap="round" />

      {/* Right arm (hangs at his side) */}
      <g>
        <rect x="146" y="154" width="19" height="54" rx="9.5" fill={C.hoodie} transform="rotate(-9 155 158)" {...stroke} />
        <circle cx="161" cy="209" r="8.5" fill={C.skin} {...stroke} />
      </g>

      {/* Hoodie body */}
      <path
        d="M70 170 Q70 150 92 147 L128 147 Q150 150 150 170 L153 214 Q153 226 141 226 L79 226 Q67 226 67 214 Z"
        fill="url(#mascot-hoodie)"
        {...stroke}
      />
      <path d="M76 172 Q74 196 76 222" stroke={C.hoodieEdge} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M144 172 Q146 196 144 222" stroke={C.hoodieEdge} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* Kangaroo pocket */}
      <path d="M86 204 Q110 196 134 204 L134 218 L86 218 Z" fill={C.hoodieShade} stroke={C.hoodieEdge} strokeWidth="2" strokeLinejoin="round" />
      {/* Hood around the neck */}
      <path d="M80 150 Q110 170 140 150 Q132 140 110 140 Q88 140 80 150 Z" fill={C.hoodieShade} {...stroke} />
      {/* Drawstrings */}
      <path d="M101 156 L99 182 M119 156 L121 182" stroke={C.string} strokeWidth="3" strokeLinecap="round" />
      <circle cx="99" cy="184" r="2.6" fill={C.string} />
      <circle cx="121" cy="184" r="2.6" fill={C.string} />

      {/* ITC lightbulb logo */}
      {lit && <circle cx="110" cy="182" r="22" fill="url(#mascot-glow)" />}
      <circle cx="110" cy="180" r="8" fill={lit ? C.logoLit : C.logo} style={{ transition: 'fill 0.3s' }} />
      <rect x="105.5" y="187" width="9" height="6" rx="1.5" fill={C.bulbBase} />
      <path d="M107 182 l3 -4 l3 4" stroke={lit ? '#a78bfa' : '#ddd6fe'} strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />

      {/* Neck */}
      <rect x="101" y="128" width="18" height="16" rx="5" fill={C.skinShade} />

      {/* Head */}
      <ellipse cx="110" cy="96" rx="45" ry="42" fill={C.skin} {...stroke} />

      {/* White hair: soft tufted mop with locks framing the headset */}
      <path
        d="M63 118 C54 100 54 76 64 58 C66 46 74 38 82 36 C82 28 90 22 98 26 C102 16 116 14 120 24 C126 16 140 20 140 30 C150 30 158 40 156 50 C166 62 168 90 158 118 C154 108 152 98 150 90 C146 84 140 80 134 79 C128 84 120 84 116 78 C110 84 100 84 96 78 C90 84 82 84 78 80 C72 82 70 90 68 98 C66 106 65 112 63 118 Z"
        fill={C.hair}
        {...stroke}
      />
      <path d="M84 44 C92 40 100 42 104 48" stroke={C.hairShade} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M118 38 C126 36 134 40 138 46" stroke={C.hairShade} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M66 72 C64 84 64 96 66 106" stroke={C.hairShade} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M155 70 C158 82 158 94 156 104" stroke={C.hairShade} strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* VR headset: strap, shell, visor and light strip */}
      <rect x="58" y="88" width="104" height="9" rx="4.5" fill={C.shell} {...stroke} />
      <rect x="68" y="78" width="84" height="30" rx="13" fill={C.shell} {...stroke} />
      <rect x="73" y="82.5" width="74" height="21" rx="9" fill="url(#mascot-visor)" stroke={C.shellEdge} strokeWidth="1.5" />
      <rect
        x="80"
        y="91"
        width="60"
        height="4"
        rx="2"
        fill={lit ? C.stripLit : C.strip}
        style={{ transition: 'fill 0.3s', filter: lit ? 'drop-shadow(0 0 4px #c4b5fd)' : 'none' }}
      />
      {frame === 'pose' && <path d="M79 86 l6 0" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.9" />}

      {/* Face below the visor */}
      <ellipse cx="86" cy="114" rx="6" ry="3.5" fill={C.blush} opacity="0.45" />
      <ellipse cx="134" cy="114" rx="6" ry="3.5" fill={C.blush} opacity="0.45" />
      <path
        d={frame === 'pose' ? 'M101 115 Q110 124 119 115' : 'M103 116 Q110 121 117 116'}
        stroke={C.mouth}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />

      {/* Left arm: swings out, then up beside his head for the snap */}
      <g
        style={{
          transform: `rotate(${armAngle}deg)`,
          transformOrigin: '74px 158px',
          transformBox: 'view-box',
          transition: 'transform 0.45s cubic-bezier(0.34, 1.4, 0.64, 1)',
        }}
      >
        <rect x="64.5" y="152" width="19" height="54" rx="9.5" fill={C.hoodie} {...stroke} />
        <path d="M66 196 h16" stroke={C.hoodieEdge} strokeWidth="2.5" strokeLinecap="round" />
        {lit && <circle cx="74" cy="210" r="26" fill="url(#mascot-glow)" className="intro-charge" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />}
        <circle cx="74" cy="209" r="8.5" fill={C.skin} {...stroke} />
        {frame === 'pose' && <path d="M70 214 q-4 4 -2 7" stroke={C.outline} strokeWidth="2.5" fill="none" strokeLinecap="round" />}
      </g>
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
// Without any of these files, the built-in vector mascot is used.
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
  return <Mascot frame={frame} lit={charging} />;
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
