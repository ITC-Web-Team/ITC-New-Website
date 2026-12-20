// Design tokens lifted from website/app/globals.css + the "WE ARE LIVE" poster.
import { continueRender, delayRender, staticFile } from 'remotion';

// Self-hosted (fontsource) so renders never depend on the network and are frame-deterministic.
const FACES: [string, number, string][] = [
  ...[300, 500, 600, 700, 800, 900].map((w) => ['Outfit', w, `fonts/outfit-latin-${w}-normal.woff2`] as [string, number, string]),
  ...[400, 500, 600].map((w) => ['Inter', w, `fonts/inter-latin-${w}-normal.woff2`] as [string, number, string]),
];
if (typeof document !== 'undefined') {
  const handle = delayRender('fonts', { timeoutInMilliseconds: 180000 });
  Promise.all(
    FACES.map(([fam, w, file]) => {
      const ff = new FontFace(fam, `url(${staticFile(file)}) format('woff2')`, { weight: String(w), unicodeRange: 'U+0000-00FF, U+2018-201D, U+2190-21FF, U+2580-259F' });
      document.fonts.add(ff);
      return ff.load();
    }),
  ).then(() => continueRender(handle)).catch(() => continueRender(handle));
}
export const FONT_DISPLAY = "'Outfit', system-ui, sans-serif"; // site h1–h6
export const FONT_BODY = "'Inter', system-ui, sans-serif";     // site body

export const C = {
  bg: '#030303',
  ink: '#f0f0f5',
  lavender: 'rgba(221,214,254,0.72)', // violet-100/65 secondary text
  v300: '#c4b5fd',
  v400: '#a78bfa',
  v500: '#8b5cf6',
  v600: '#7c3aed',
  blue: '#5b6cff',
  indigo: '#6366f1',
  magenta: '#c084fc',
  cardBorder: 'rgba(167,139,250,0.22)',
};
// Poster "LIVE." gradient: periwinkle → violet → orchid
export const LIVE_GRAD = 'linear-gradient(100deg, #6a7bff 0%, #8b6cff 40%, #b26bff 70%, #d08bff 100%)';
// Site hero title gradient: blue → white → purple
export const HERO_GRAD = 'linear-gradient(90deg, #9fb4ff 0%, #ffffff 45%, #d5a6ff 70%, #a855f7 100%)';
// Site .card surface
export const CARD_BG = 'linear-gradient(155deg, rgba(76,29,149,0.34) 0%, rgba(24,12,44,0.88) 45%, rgba(14,8,26,0.92) 100%)';

export const alpha = (hex: string, a: number) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

// Motion personality: "bold/energetic" preset (18f entrances, expo-out, overshoot ~1.1 on landings).
export const ENTER = 18;
