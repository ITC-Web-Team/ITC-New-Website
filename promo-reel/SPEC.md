# ITC website launch reel — design spec

Made with the `video-shotcraft` skill in **autonomous free-creation** mode. The user supplied the theme
(the "WE ARE LIVE." poster) and asked for a unique, eye-catching ~1 min reel using real UI and real 3D.

## Product brief

- **What:** tech-iitb.org, the new Institute Technical Council (IIT Bombay) website. Desktop-first Next.js site
  with Spline 3D scenes on every page.
- **Audience:** IIT Bombay students on Instagram Reels and Shorts. Vertical 1080×1920, 30 fps, 49.4 s (102 beats).
- **Message:** "We are live." A fast hype reel that introduces the new site, not a walkthrough.
- **Shows (per user, v2):** only two features, the 3D club worlds and the events calendar. Everything else is
  hype for the site itself: real 3D from every page, kinetic type, the live club/team logos, a wall of pages.
  Achievements, Hall of Fame, Team/Gojo, About and Portals were cut on request.
- **Data:** all content is public on tech-iitb.org. Captured live on 2026-12-20. Logos (11 clubs, 15 tech teams,
  competition teams, duplicates of club logos dropped → 27) come from `backend.tech-iitb.org/api`.

## Visual tokens (from `website/app/globals.css` + poster)

| Token | Value |
|---|---|
| Background | `#030303` |
| Display font | Outfit 600–900 (site h1–h6), self-hosted from fontsource |
| Body font | Inter 400–600 |
| Violet scale | 300 `#c4b5fd`, 400 `#a78bfa`, 500 `#8b5cf6`, 600 `#7c3aed` |
| Secondary text | lavender, `rgba(221,214,254,0.72)` |
| "LIVE." gradient | `#6a7bff → #8b6cff → #b26bff → #d08bff` |
| Card surface | site `.card` gradient, violet hairline border |
| Signature element | poster neon ellipse: 14–18 hairline ellipses, blue→violet→orchid, soft bloom |

Motion personality: "bold / energetic" preset (18f entrances, expo-out `bezier(0.16,1,0.3,1)`, overshoot
landings), all cuts on the BGM beat grid.

## Music

`bgm-tech-house.mp3` (Mixkit, from the skill's BGM set). Measured 123.99 BPM, t0 = 1.7245 s, residual p95 12 ms.
The reel starts the track at bar 5 (11.403 s), so the drop lands on beat 8 (3.87 s), right where
"WE ARE" slams. One beat = 14.52 f. All shot boundaries are `beatF(n)` in `src/timeline.ts`.
No SFX: Freesound is not reachable from this environment, so the track carries the edit.
Renders come in two versions: with BGM, and silent (`--props='{"bgm":false}'`).

## Storyboard (v2, beats → 14.52 f each)

| # | Beats | Time | Shot | Motion |
|---|---|---|---|---|
| 1 | 0–8 | 0–3.9 s | Real loading-intro robot boots | slow push, mono type-on |
| 2 | 8–16 | 3.9–7.7 s | **WE ARE / LIVE.** | score-slam ×2, ring + shake + violet flash, neon rings, slow push |
| 3 | 16–24 | 7.7–11.6 s | Real 3D hero in tilted window, "Tinker. Innovate. Create." one per beat | kanada swing-in, dive-in hand-off |
| 4 | 24–42 | 11.6–20.3 s | **11 clubs. 11 worlds.** All 12 real club captures, one hard cut per beat; the last world (Aeromodelling) holds under the URL (the half-beat replay was cut on request) | zoom punch + club-colour flash per cut, glow plate, club name + counter |
| 5 | 42–50 | 20.3–24.2 s | Every club. Every team. **One home.** 27 live logos burst from centre onto a wall | four waves, spring settle, wall pulses b5/b6, rush to camera |
| 6 | 50–66 | 24.2–31.9 s | **Every event. One calendar.** (NEW) then dive into the ongoing list, "Never miss a thing." | calendar flip-up, chip marquee, camera push |
| 7 | 66–74 | 31.9–35.8 s | Real 3D from every page, cut every 2 beats: ALL NEW. / ALL YOURS. (the earlier REAL 3D … JUST OPEN THE LINK run was cut on request) | zoom punch, word slams, rings on the last phrase |
| 8 | 74–90 | 35.8–43.6 s | Inside the hero window → hard pull-back to a tilted wall of 12 live pages. "One site. Everything tech at IIT Bombay." | rows drift opposite ways, whip out |
| 9 | 90–102 | 43.6–49.4 s | Poster lockup: WE ARE LIVE., two windows, rings, "tech-iitb.org ↗" | fly-in, single sheen, hold |

## How the real footage was captured

`capture/vt.cjs` drives headless Chromium (SwiftShader WebGL) against the live site with a **virtual clock**:
`requestAnimationFrame`, `performance.now`, `Date.now`, timers and CSS animations advance exactly 1/30 s per
captured frame. That gives perfectly smooth 30 fps footage of the Spline scenes even though software rendering
manages only about 1 fps in real time. Portrait captures hide the site's desktop-only overlay. Background
captures hide all DOM except the canvas. Blocked third-party hosts (gstatic Draco decoder, unpkg Spline WASM) are
served from the identical npm packages. Stills are 2× element cutouts via CDP clip screenshots.

## Deliberate rule deviations

- Q3/R4: one screen shake only (LIVE. slam). The "WE ARE" slam has a ring + flash but no shake (one shake source per shot).
- S1/S4: no SFX (network). BGM only.
- R4 (≤3 frame-level beat hits) is exceeded on purpose in shots 4 and 7: the user asked for a fast, flashy hype reel.
  The flashes are 3 frames, tinted, and capped at 35% (clubs) / 20% (3D montage).

## Rebuild

```bash
npm install
mkdir -p capture/out && cd capture/out
node ../jobs.cjs hero about events_v ach_v hof_v team_v tech_v club0 club1 club2 club3 club4 club5 club6 club7 club8 club9 club10 club11 > jobs.log
node ../cap_intro.cjs && node ../stills.cjs && cd ../..
# logos: public/logos/00–26.png, 320×320, from /api/bodies/?type=0|1 and /api/competition-teams/
ln -sfn "$PWD/capture/out/frames" public/frames && ln -sfn "$PWD/capture/out/stills" public/stills
./gen-exists.sh
npx remotion bundle src/index.ts --out-dir=build
npx remotion render build ItcReel out/itc-reel.mp4 --timeout=180000
npx remotion render build ItcReel out/itc-reel-nobgm.mp4 --props=props-nobgm.json --timeout=180000
```

Captures take about 1–4 min per job with SwiftShader.
