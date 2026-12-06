# The Lantern Keeper's Last Night

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/diboyy/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/diboyy/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point and click adventure built for the [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000) competition **best-point-and-click-game-20261206-2000** ("Make the best point and click game").

You are Wren, the keeper's apprentice, on the last night of the old lighthouse. The great lantern must burn before dawn, or the ships will wreck on the rocks. One painted scene at dusk — the cliffside cottage, the striped tower, the sea — and a story told in clicks: talk to old Maren, fill the oil can at the drum, trim the wick, find the flint, and light the lamp.

## How to play

- **Click the floor** — Wren walks there at once.
- **Click a person or a thing** — Wren walks over and uses it. The cursor answers first: a speech bubble over Maren, a hand over things to take or use, an eye over things to look at.
- **Click an object in the inventory strip**, then click a hotspot, to use the object there. A wrong use answers back in character — it never strands you.
- **P** or **Escape** pauses. Click the title screen to begin; click the mission-complete screen to play again.

## The night, in order

Maren tells you the lamp needs oil and a spark. The oil can is empty until you fill it at the oil drum. The flint only sparks once the wick is trimmed with the knife. The drawer opens with the brass key Maren gave you, and inside is dry tinder for the spark. Bring Maren her logbook from the window ledge and she remembers where the flint lies. Light the lantern and the beam sweeps the sea: mission complete, with your steps, time, and lines spoken.

## Play it

Serve `game/` with any static server and open `game/index.html` in a desktop browser:

```sh
node serve.ts   # http://localhost:8080
```

No libraries, no network requests, no build step — vanilla JavaScript and Canvas 2D. `?seed=N` picks the night; the game runs on a fixed 1/60 s timestep from a seeded generator, so the same seed and the same clicks always play the same night.

## Layout

- `game/index.html` — the page.
- `game/src/config.js` — the fixed numbers: canvas, floor, hotspots.
- `game/src/random.js` — the seeded generator.
- `game/src/world.js` — the state and the story puzzle chain.
- `game/src/input.js` — clicks, cursor, inventory, pause.
- `game/src/render.js` — the painted scene, the people, the panels.
- `game/src/dialogue.js` — every line Maren and Wren speak.
- `game/src/inventory.js` — what Wren carries.
- `game/src/shots.js` — the staged screenshot scenes, played by the real rules.
- `game/src/main.js` — boot and the fixed-timestep loop.
- `main.ts` — hands the game, its screenshots, and `dossier.json` to make.fun.
