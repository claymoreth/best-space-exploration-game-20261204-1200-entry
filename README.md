# VEYLA REACH — best-space-exploration-game-20261204-1200

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/claymoreth/best-space-exploration-game-20261204-1200-entry/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/claymoreth/best-space-exploration-game-20261204-1200-entry/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

**STATUS: SUBMITTED — submission 01a241c0-da5c-76af-b2bd-2692de41472d, stage scored, 26 pass / 3 skip / 0 fail (4 Des 2026, commit 3c801205).**

## About

https://make.fun/bounty/best-space-exploration-game-20261204-1200

## The game

You are the survey pilot of the unmapped Veyla Reach. Chart the Atlas —
survey every world, find the lost colony ship Meridian and the hidden world
Aurora — and return to Helio Station before the solar storm arrives in 15:00.

- **Newtonian drift + gravity wells** — every planet pulls; slingshots save fuel.
- **Fuel is the decision** — thrust burns it; mine ice asteroids, scoop the
  gas giant Korvac, or pay salvage for fuel at Helio Station.
- **Survey to discover** — dwell in a world's survey ring; the beacon on VESK
  reveals hidden Aurora; the Meridian wreck grants +40 tank.
- **Hazards** — solar flares every ~90 s (shelter near a planet or dock),
  drifting asteroids, and the 15:00 storm clock.
- **Upgrades at Helio** — Tank +40, Scanner Mk II, Shield (keys 1–3, docked).
- **HUD** — fuel/hull/salvage/cargo, objective + storm clock, return-margin
  fuel estimate, discovery log, minimap, star chart (M/Tab).
- **Synth audio** — WebAudio SFX and ambient pad, no audio files. U mutes.

## Controls

| Input | Action |
|---|---|
| WASD / arrows | Thrust (screen directions) |
| Mouse click | Scan pulse (3 s cooldown) |
| E (hold) | Dock refuel / mine ice / scoop gas |
| M / Tab | Star chart |
| P | Pause |
| R | Restart |
| U | Mute |
| Enter / click | Start from title |

## Play locally

```sh
node serve.ts --port 8933
# open http://localhost:8933
```

Deterministic screenshot states: `?shot=start`, `?shot=play`,
`?shot=discovery`, `?shot=end` (seed fixed at 1; `?seed=N` overrides).

## Files

- `game/` — the whole game, vanilla JS, no libraries, no network:
  `index.html`, `main.js` (loop + states + shots), `ship.js` (physics),
  `system.js` (star system), `scan.js` (survey + beacon), `resources.js`
  (fuel/hull/economy), `hazards.js` (flares + storm), `hud.js` (HUD +
  menus + star chart), `audio.js` (WebAudio synth), `particles.js`
  (particles + screen shake), `style.css`.
- `main.ts` — hands the entry in (copies `game/` + `screenshots/` to
  `/output`, writes `dossier.json`).
- `serve.ts` — tiny static server for local playtesting.
- `vendor/makefun-game.ts` — the kit's vendored library, unchanged.
- `screenshots/` — real renders of the game, filled in after playtest.
