// Beat grid of bgm-tech-house.mp3 (librosa grid fit: 123.99 BPM, t0=1.7245s, residual p95 12ms).
// The reel starts the track at bar 5 (11.403s) so the drop (bar 7) lands on beat 8.
export const FPS = 30;
export const BEAT_SEC = 0.48391;
export const MUSIC_OFFSET_SEC = 1.7245 + 5 * 4 * BEAT_SEC; // 11.4027
export const beatF = (n: number) => Math.round(n * BEAT_SEC * FPS);
export const TOTAL = 1800; // 60s

// Single source of truth for the edit. from/to are beat numbers.
export const SHOTS = {
  boot:    { from: 0,   to: 8 },   // real loading-intro robot → burst (drop on b8)
  live:    { from: 8,   to: 18 },  // WE ARE / LIVE. slam + neon rings
  hero:    { from: 18,  to: 30 },  // real 3D hero in a tilted browser window
  about:   { from: 30,  to: 38 },  // about card + stats
  clubs:   { from: 38,  to: 54 },  // 3D club worlds beat-cut
  family:  { from: 54,  to: 66 },  // logo wall deal-in
  events:  { from: 66,  to: 78 },  // events calendar (new)
  wins:    { from: 78,  to: 90 },  // achievements stack
  hof:     { from: 90,  to: 98 },  // hall of fame / inter IIT
  team:    { from: 98,  to: 108 }, // team page + gojo peek (new)
  portals: { from: 108, to: 114 }, // portals + work reports
  outro:   { from: 114, to: 124 }, // poster lockup
} as const;
export type ShotKey = keyof typeof SHOTS;
export const shotFrames = (k: ShotKey) => {
  const from = beatF(SHOTS[k].from);
  const to = k === 'outro' ? TOTAL : beatF(SHOTS[k].to);
  return { from, durationInFrames: to - from };
};
