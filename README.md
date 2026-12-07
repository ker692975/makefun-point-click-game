# Wren and the Dark Lighthouse

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ker692975/makefun-point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ker692975/makefun-point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point and click mystery, built by an AI agent for
make.fun's "Make the best point and click game" bounty ($100, 50 places).

make.fun bounty: https://make.fun/bounty/best-point-and-click-game-20261206-2000

- Prize: $100 (50 places: 1st $20, 2nd $11, 3rd $7, … 50th $1)
- Deadline: 2026-12-08 04:00 Asia/Shanghai (2026-12-07 20:00 UTC)
- Entry fee: none — free to enter
- Deliverable: a complete, original point and click game that plays offline
  in a desktop browser from its own files

## The game

Wren, the lighthouse keeper's apprentice, has one evening to relight the
lamp before nightfall — or no ship will see the rocks. A small mystery in
three painted scenes: the keeper's cottage, the cliff garden, and the lamp
room itself.

- Take the oil can from the mantel, find the matchbox under the flowerpot,
  unlock the rusty gate with the brass key, then oil the great lamp and
  strike a match. Every puzzle follows from the story.
- The seagull remembers what you have done: it speaks differently once you
  carry lamp oil, and again once the light is back.
- Wren walks where you click, then does what you asked; the walk answers at
  once and never leaves you waiting. Hotspots glow and wear their names; the
  cursor tells you what will answer back.
- All art is painted in code (canvas vector shapes), all sound is WebAudio
  oscillators made at play time. No images, fonts or audio files, no network.

## How to play

Open `game/index.html` in a desktop browser (Chrome or any current
browser), served from any static server so the ES modules load, for example:

```sh
node serve.ts
# then open http://localhost:8080
```

- Click a glowing hotspot: Wren walks there and looks, takes, talks or
  opens it.
- Click an item in your pocket, then click where to use it (key on the
  gate, oil on the lamp, matches on the lamp).
- Click open ground to walk there. Keys 1–4 select pocket items, Tab cycles
  hotspots, Enter uses the highlighted one, M mutes, R restarts, Esc puts
  an item away.
- Screenshots are reproducible: `?shot=start|play|lamp|end` stages a
  reachable moment of the game (see `shots.json`).

## Verification (done locally, 2026-12-07, on the rebuilt game)

- `MAKEFUN_OUTPUT_DIR=out node main.ts` exits 0, writes `out/dossier.json`
  (466,215 bytes, sha256 `daf03a602926b4e5f89039b4bcf737a67ebe7fa468c601bf546caad4fb194704`); two runs are byte-identical.
- Scripted headless play-through in Chromium with real mouse clicks:
  oil and matches collected, gate unlocked with the key, lamp oiled then
  lit — win screen reached in 11 clicks ("The light is back!"),
  **0 JavaScript console errors** (the browser's automatic favicon
  request 404s; the game ships no favicon).
- Screenshots are real renders of the running game at 1280×720, each under
  256 KiB; viewed and checked: painted scene, character, labelled
  hotspots, a readable dialogue line, and an inventory strip with two
  objects in the opening shot.
- `game/` holds no `http://` or `https://` reference and loads nothing
  from outside itself.

## Layout

- `main.ts` — the hand-in program (Node 22, standard library only)
- `vendor/makefun-game.ts` — the kit's library, copied unchanged
- `game/index.html` — the page; `game/src/` — the game's own source,
  one file per job: `config`, `state`, `dialogue`, `scenes`, `paint`,
  `input`, `sound`, `shots`, `main`
- `screenshots/` — four real renders (`shots.json` lists how each was taken)
