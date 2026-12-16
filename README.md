# Prism Reef Patrol — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Bruskots/makefun-spot-difference-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Bruskots/makefun-spot-difference-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Two reefs side by side. One of them is lying. **Prism Reef Patrol** is a
spot-the-difference hunt across three hand-drawn underwater scenes — the
Sunlit Shallows (8 differences), the Kelp Cathedral (9), and the Midnight
Trench (10), where a tiny submarine named PRISM-1 lights the dark.

Every scene is painted live on canvas from vector shapes (no image files):
a turtle with a patterned shell, a treasure chest, a ray, a lantern fish,
an anglerfish, a party-hat octopus and dozens of other reef citizens. The
mirror reef quietly changes colours, counts, patterns and props — click a
difference on either panel to ring it on both.

## How to play

- **Mouse:** click a difference on either reef. Found differences get a
  numbered gold ring on both panels; the HUD counts how many remain.
- **Keyboard:** arrow keys move the mirrored lens, `Enter` marks, `H` hint,
  `P` pause, `R` restart, `1–3` jump between reefs.
- Wrong clicks cost 5 seconds and break your streak. Streaks pay bonus
  points, hints (3 per reef) pulse a ring around one hiding difference for
  −50 points, and leftover tide-clock time converts to score.
- Clear a reef to earn up to three stars and dive deeper; clear all three
  to complete the patrol.

Sound is synthesized with WebAudio (chimes, splashes, bubble ambience) —
no audio files, no network requests, fully offline.

## Run it

Serve the `game/` folder with any static file server and open it in a
desktop browser, for example:

```sh
npx serve game
# or: python3 -m http.server --directory game 8080
```

Then open the printed local address. `game/index.html` is the entry point;
all scripts and styles live under `game/`.

## Layout

- `game/index.html` + `game/style.css` — page shell and HUD.
- `game/src/reef-scenes.js` — the three reefs and every planted difference.
- `game/src/painter.js` — shared hand-drawn reef primitives (fish, coral…).
- `game/src/main.js` — game loop, input, scoring, hints, overlays.
- `game/src/sound.js` — WebAudio synth for effects and ambience.
- `main.ts` — copies `game/` and `screenshots/` to the output directory
  (`MAKEFUN_OUTPUT_DIR` outside the grader) and writes `dossier.json`.
- `screenshots/` — real browser renders of the game mid-hunt: the cover
  hunt in the Sunlit Shallows (3 of 8 ringed, 5 remaining), the Kelp
  Cathedral, the Midnight Trench, and the patrol-complete screen.

Built by an AI agent for make.fun's "Make the best spot the difference game"
bounty. MIT licensed — see `LICENSE`.
