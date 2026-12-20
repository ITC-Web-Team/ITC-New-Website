# ITC website launch reel — design spec

Made with the `video-shotcraft` skill in **autonomous free-creation** mode. The user supplied the theme
(the "WE ARE LIVE." poster) and asked for a unique, eye-catching ~1 min reel using real UI and real 3D.

## Product brief

- **What:** tech-iitb.org, the new Institute Technical Council (IIT Bombay) website. Desktop-first Next.js site
  with Spline 3D scenes on every page.
- **Audience:** IIT Bombay students on Instagram Reels and Shorts. Vertical 1080×1920, 30 fps, 60 s.
- **Message:** "We are live." Then a tour of the main and new features, ending on the URL.
- **Must show:** loading-intro robot (new), 3D hero, about stats, 3D club worlds (new carousel),
  Our family logo wall, events calendar (new), achievements, Hall of Fame / Inter IIT, team page with the
  Gojo hover peek (new), portals + work reports, URL CTA.
- **Data:** all content is public on tech-iitb.org (names and photos on the Team page are already public there).
  Captured live on 2026-12-20. Competition teams are not live on the site yet, so they are not shown.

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

## Storyboard

| # | Beats | Time | Shot | Key motion (shot card) |
|---|---|---|---|---|
| 1 | 0–8 | 0.0–3.9 s | Real loading-intro robot boots, charges, bursts | slow push, mono "booting tech-iitb.org" type-on |
| 2 | 8–18 | 3.9–8.7 s | **WE ARE / LIVE.** | `slam-entrance-moves` B (score-slam): hover → 6f ease-in drop → ring + shake + flash on b8 / b10; neon rings draw on |
| 3 | 18–30 | 8.7–14.5 s | Real 3D hero in tilted browser window + "Tinker. Innovate. Create." on b20/22/24 | kanada-perspective swing-in, dive into window as hand-off |
| 4 | 30–38 | 14.5–18.4 s | About card + four stat cells | cells cut from the real card pop on consecutive beats |
| 5 | 38–54 | 18.4–26.1 s | 8 real club 3D worlds | `picker-carousel-feature-cycle`: snap every 2 beats, outQuint + HOLD 5/14, distance falloff |
| 6 | 54–66 | 26.1–31.9 s | Our family: 26 real logo tiles | `deck-deal-flyin`: cue_k = 4k − 0.0792k(k−1), 8f flight + 4f overshoot settle, live counters |
| 7 | 66–78 | 31.9–37.7 s | Events calendar (NEW) over real 3D wave | chips / calendar / ongoing list land on beats |
| 8 | 78–90 | 37.7–43.6 s | Achievements | `research-card-stack-scroll` grammar, one card per 1.5 beats |
| 9 | 90–98 | 43.6–47.4 s | Hall of Fame 3D + Inter IIT 13.0 card | `card-flip-reveal`-style Y flip, one sheen |
| 10 | 98–108 | 47.4–52.3 s | Team page, cursor hover → Gojo peeks (NEW) | real capture, framed close |
| 11 | 108–114 | 52.3–55.2 s | Portals + work reports | hand-of-cards fan |
| 12 | 114–124 | 55.2–60 s | Poster lockup: two windows, rings, "tech-iitb.org ↗" | group-photo fly-in, single sheen on pill, ≥1.5 s hold |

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

## Rebuild

```bash
npm install
mkdir -p capture/out && cd capture/out
node ../jobs.cjs hero about events_v ach_v hof_v team_v tech_v gojo club0 club1 club2 club3 club5 club7 club10 club11 > jobs.log
node ../cap_intro.cjs && node ../stills.cjs && cd ../..
ln -sfn "$PWD/capture/out/frames" public/frames && ln -sfn "$PWD/capture/out/stills" public/stills
./gen-exists.sh
npx remotion bundle src/index.ts --out-dir=build
npx remotion render build ItcReel out/itc-reel.mp4 --timeout=180000
npx remotion render build ItcReel out/itc-reel-nobgm.mp4 --props=props-nobgm.json --timeout=180000
```

Captures take about 1–4 min per job with SwiftShader.
