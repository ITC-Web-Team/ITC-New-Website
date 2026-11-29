'use client';

import { useEffect, useRef, useState } from 'react';

const EDGE_CONFIG = {
  top: {
    pocketClass: 'bottom-[calc(100%-1px)] -translate-x-1/2 h-[84px] w-[96px]',
    slidePosClass: 'bottom-0 left-1/2',
    hidden: 'translate(-50%, 100%)',
    shown: 'translate(-50%, 26px)',
    rot: '0deg',
    axis: 'left',
    range: [22, 78],
  },
  bottom: {
    pocketClass: 'top-[calc(100%-1px)] -translate-x-1/2 h-[84px] w-[96px]',
    slidePosClass: 'top-0 left-1/2',
    hidden: 'translate(-50%, -100%)',
    shown: 'translate(-50%, -26px)',
    rot: '180deg',
    axis: 'left',
    range: [22, 78],
  },
  left: {
    pocketClass: 'right-[calc(100%-1px)] -translate-y-1/2 h-[96px] w-[84px]',
    slidePosClass: 'right-0 top-1/2',
    hidden: 'translate(100%, -50%)',
    shown: 'translate(26px, -50%)',
    rot: '-90deg',
    axis: 'top',
    range: [18, 82],
  },
  right: {
    pocketClass: 'left-[calc(100%-1px)] -translate-y-1/2 h-[96px] w-[84px]',
    slidePosClass: 'left-0 top-1/2',
    hidden: 'translate(-100%, -50%)',
    shown: 'translate(-26px, -50%)',
    rot: '90deg',
    axis: 'top',
    range: [18, 82],
  },
};

const ALL_EDGES = ['top', 'right', 'bottom', 'left'];
const HORIZONTAL_CLEARANCE_PX = 68;
const EXIT_DURATION_MS = 240;

function pickRandomPeek(rect, previousEdge) {
  const candidates = ALL_EDGES.filter((edge) => {
    if (!rect || typeof window === 'undefined') return true;
    if (edge === 'left') return rect.left >= HORIZONTAL_CLEARANCE_PX;
    if (edge === 'right') return window.innerWidth - rect.right >= HORIZONTAL_CLEARANCE_PX;
    return true;
  });

  const pool = candidates.length > 0 ? candidates : ['top', 'bottom'];
  const freshPool = pool.length > 1 && previousEdge
    ? pool.filter((edge) => edge !== previousEdge)
    : pool;

  const edge = freshPool[Math.floor(Math.random() * freshPool.length)];
  const [min, max] = EDGE_CONFIG[edge].range;
  const offset = Math.round(min + Math.random() * (max - min));

  return { edge, offset };
}

/**
 * Wraps a profile card so a pixel-art Gojo peeks out from behind a random edge
 * (top, right, bottom, or left) while gripping onto the card border with his hands.
 */
export default function GojoPeekWrapper({ children, enabled = true, className = '' }) {
  const containerRef = useRef(null);
  const lastEdgeRef = useRef(null);
  const exitTimerRef = useRef(null);
  const peekIdRef = useRef(0);

  const [peek, setPeek] = useState(null); // { id, edge, offset }
  const [isPeeking, setIsPeeking] = useState(false);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  if (!enabled) {
    return <div className={className}>{children}</div>;
  }

  const handleMouseEnter = () => {
    if (exitTimerRef.current) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }

    const rect = containerRef.current?.getBoundingClientRect();
    const { edge, offset } = pickRandomPeek(rect, lastEdgeRef.current);
    lastEdgeRef.current = edge;
    peekIdRef.current += 1;

    setPeek({ id: peekIdRef.current, edge, offset });
    setIsPeeking(true);
  };

  const handleMouseLeave = () => {
    setIsPeeking(false);
    if (exitTimerRef.current) {
      window.clearTimeout(exitTimerRef.current);
    }
    exitTimerRef.current = window.setTimeout(() => {
      setPeek(null);
      exitTimerRef.current = null;
    }, EXIT_DURATION_MS);
  };

  const cfg = peek ? EDGE_CONFIG[peek.edge] : null;
  const zClass = isPeeking ? 'z-30' : peek ? 'z-20' : 'z-0';

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative ${zClass} ${className}`}
    >
      {/* Layer 1 (behind card): Gojo's head peeking out cleanly from behind the edge */}
      {peek && cfg && (
        <div
          key={`head-${peek.id}`}
          aria-hidden="true"
          className={`pointer-events-none absolute z-0 select-none overflow-hidden ${cfg.pocketClass}`}
          style={{ [cfg.axis]: `${peek.offset}%` }}
        >
          <div
            className={`absolute h-[76px] w-[76px] ${cfg.slidePosClass} ${
              isPeeking
                ? 'animate-[gojo-peek-in_380ms_cubic-bezier(0.34,1.56,0.64,1)_both] motion-reduce:animate-none'
                : 'animate-[gojo-peek-out_220ms_cubic-bezier(0.4,0,0.2,1)_both] motion-reduce:animate-none'
            }`}
            style={{
              '--gojo-hidden': cfg.hidden,
              '--gojo-shown': cfg.shown,
              transform: isPeeking ? cfg.shown : cfg.hidden,
            }}
          >
            <img
              src="/img/gojo-peek.png"
              alt=""
              draggable={false}
              className={`h-full w-full object-contain drop-shadow-[0_0_10px_rgba(168,85,247,0.55)] ${
                isPeeking
                  ? 'animate-[gojo-peek-wiggle_1.8s_ease-in-out_360ms_infinite] motion-reduce:animate-none'
                  : ''
              }`}
              style={{
                '--gojo-rot': cfg.rot,
                transform: `rotate(${cfg.rot})`,
                imageRendering: 'pixelated',
              }}
            />
          </div>
        </div>
      )}

      {children}

      {/* Layer 2 (in front of card border): Gojo's hands gripping onto the rim */}
      {peek && cfg && (
        <div
          key={`hands-${peek.id}`}
          aria-hidden="true"
          className={`pointer-events-none absolute z-20 select-none ${cfg.pocketClass}`}
          style={{ [cfg.axis]: `${peek.offset}%` }}
        >
          <div
            className={`absolute h-[76px] w-[76px] ${cfg.slidePosClass} ${
              isPeeking
                ? 'animate-[gojo-hands-in_240ms_cubic-bezier(0.34,1.56,0.64,1)_120ms_both] motion-reduce:animate-none'
                : 'animate-[gojo-hands-out_150ms_ease-in_both] motion-reduce:animate-none'
            }`}
            style={{
              '--gojo-shown': cfg.shown,
              transform: cfg.shown,
              opacity: isPeeking ? 1 : 0,
            }}
          >
            <img
              src="/img/gojo-hands.png"
              alt=""
              draggable={false}
              className="h-full w-full object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]"
              style={{
                transform: `rotate(${cfg.rot})`,
                imageRendering: 'pixelated',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
