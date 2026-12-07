# The Keeper of Gullmere Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Daniel5733/point-and-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Daniel5733/point-and-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An entry for the make.fun bounty [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Fog is rolling into the fishing harbour of Gullmere, the ferry is still out, and the lighthouse is dark.
You are Tamsin, the keeper's apprentice, on her first night alone. Win the trust of Old Hesk the
ferrywoman, bargain with a thieving gull, pick the right oil from the keeper's own notes, and light
the lamp before the ferry runs onto the Teeth.

A short, complete adventure: three hand-painted scenes (all drawn in code on a Canvas 2D), one
NPC who remembers what you did, four inventory items, three story puzzles, an ending that changes
with how you played, and a replay. Every sound is synthesised with WebAudio. No libraries, no build
step, no network.

## Play

```
node serve.ts
```

then open http://localhost:8080 in desktop Chrome.

| Input | Does |
| --- | --- |
| Left click | Walk / use / talk (the cursor shows which) |
| Right click | Look |
| Click an item, then a hotspot | Use the item on it |
| Tab (hold) | Show every hotspot |
| Space / Enter | Skip a line (a click skips it too) |
| ← / → , Enter, L | Cycle hotspots, use, look (keyboard play) |
| 1–6, I | Pick an item / cycle the item in hand (right-click an item to look at it) |
| Esc | Menu (resume, restart, sound) |

## Layout

- `game/` the game: `index.html` and small ES modules under `game/src/` (logic in `game/src/logic/`,
  painting in `game/src/art/`, the browser shell in `game/src/ui/`).
- `tools/playtest.mjs` walks the whole solution (a polite and a cheeky route) through the game logic in Node.
- `tools/smoke.mjs` plays the opening in headless Chrome with real mouse and keyboard events.
- `tools/shoot.mjs` takes the screenshots from the real game in headless Chrome: each is a
  scripted state opened by a URL hash (`#shot=cover`, `talk`, `puzzle`, `ending`, see `shots.json`).
- `tools/gate-check.mjs out` checks an output directory against the gate's rows.
- `main.ts` hands the entry in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## License

MIT
