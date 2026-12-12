# EmberWay — the torchlit labyrinth

A torchlit maze game for the desktop browser, built for make.fun's
best-maze-game bounty. You are a torchbearer lost in a network of caverns:
carry your flame through braided stone mazes, gather glowing embers to widen
your circle of light, and reach the green beacon before the torch burns down.

## Play

```sh
node serve.ts            # serves game/ on http://localhost:8080
# open http://localhost:8080 in a desktop browser
```

## How it plays

- **Move** with arrow keys or WASD; the maze walls slide you smoothly along their faces.
- **Embers** (glowing motes) are worth 10 points each and permanently widen your torchlight.
- **The beacon** (green portal) ends the level: a time bonus plus an efficiency bonus for
  beating the maze's par distance is awarded.
- **6 caverns**, each larger and darker than the last; the timer shortens as you descend.
- **The torch flickers** — the world beyond your light radius stays hidden until you walk it.
- High score persists for the session; press **R** mid-run to restart, **ENTER** to confirm.

## Structure

- `game/index.html` — page shell
- `game/js/config.js` — tuning constants, level sizing curves
- `game/js/maze.js` — seeded recursive-backtracker maze generation + braiding + BFS par
- `game/js/player.js` — circle-vs-walls movement with axis-separated sliding
- `game/js/render.js` — layered painter: stone floors/walls, beacon, embers, torch fog
- `game/js/hud.js` — status strip and overlay screens
- `game/js/input.js` — keyboard state
- `game/js/main.js` — game loop and state machine
- `main.ts` — make.fun entry program (copies game/ + screenshots/, writes dossier.json)

No network requests, no build step, no dependencies — plain ES modules over canvas.

## License

MIT
