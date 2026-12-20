// Beat grid of bgm-tech-house.mp3 (librosa grid fit: 123.99 BPM, t0=1.7245s, residual p95 12ms).
// The reel starts the track at bar 5 (11.403s) so the drop (bar 7) lands on beat 8.
export const FPS = 30;
export const BEAT_SEC = 0.48391;
export const MUSIC_OFFSET_SEC = 1.7245 + 5 * 4 * BEAT_SEC; // 11.4027
export const beatF = (n: number) => Math.round(n * BEAT_SEC * FPS);
export const TOTAL = Math.round(102 * BEAT_SEC * FPS); // 102 beats ≈ 49.4s

// Single source of truth for the edit. from/to are beat numbers.
export const SHOTS = {
  boot:   { from: 0,   to: 8 },   // real loading-intro robot → burst (drop on b8)
  live:   { from: 8,   to: 16 },  // WE ARE / LIVE. slam + neon rings
  hero:   { from: 16,  to: 24 },  // real 3D hero in a tilted browser window
  clubs:  { from: 24,  to: 42 },  // 3D club worlds: one hard cut per beat, last world holds under the URL
  logos:  { from: 42,  to: 50 },  // live logo burst (all clubs, tech + competition teams)
  events: { from: 50,  to: 66 },  // events calendar (new)
  hype:   { from: 66,  to: 74 },  // real 3D from every page + "ALL NEW. / ALL YOURS."
  wall:   { from: 74,  to: 90 },  // wall of browser windows, pull-back
  outro:  { from: 90,  to: 102 }, // poster lockup
} as const;
export type ShotKey = keyof typeof SHOTS;
export const shotFrames = (k: ShotKey) => {
  const from = beatF(SHOTS[k].from);
  const to = k === 'outro' ? TOTAL : beatF(SHOTS[k].to);
  return { from, durationInFrames: to - from };
};
