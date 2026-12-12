// player.js — the torchbearer: circle movement with wall collision (axis-separated sliding).

const RADIUS = 11;

export function createPlayer(cellX, cellY, cell) {
  return {
    x: cellX * cell + cell / 2,
    y: cellY * cell + cell / 2,
    r: RADIUS,
    moving: false,
    facing: { x: 0, y: 1 },
    anim: 0,
  };
}

/** Move the player along vx/vy for dt seconds, colliding against maze walls. */
export function updatePlayer(player, vx, vy, dt, maze, cell) {
  player.moving = Math.hypot(vx, vy) > 0;
  if (player.moving) {
    const len = Math.hypot(vx, vy);
    player.facing.x = vx / len;
    player.facing.y = vy / len;
    player.anim += dt * 9;
  }
  const moveAxis = (axis, delta) => {
    if (delta === 0) return;
    const steps = Math.max(1, Math.ceil(Math.abs(delta) / 3));
    for (let i = 1; i <= steps; i++) {
      const t = delta * (i / steps);
      let nx = player.x, ny = player.y;
      if (axis === 0) nx += t; else ny += t;
      [nx, ny] = resolve(nx, ny, maze, cell);
      player.x = nx; player.y = ny;
    }
  };
  moveAxis(0, vx * dt);
  moveAxis(1, vy * dt);
}

/** Clamp a proposed center against the solid wall faces of the cell it lands in. */
function resolve(nx, ny, maze, cell) {
  const cols = maze.cols, rows = maze.rows;
  if (nx < 11) nx = 11;
  if (ny < 11) ny = 11;
  if (nx > cols * cell - 11) nx = cols * cell - 11;
  if (ny > rows * cell - 11) ny = rows * cell - 11;
  const cx = Math.floor(nx / cell), cy = Math.floor(ny / cell);
  if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) return [nx, ny];
  const w = maze.walls[cy][cx];
  const r = 11;
  if (w.w) nx = Math.max(nx, cx * cell + r);
  if (w.e) nx = Math.min(nx, (cx + 1) * cell - r);
  if (w.n) ny = Math.max(ny, cy * cell + r);
  if (w.s) ny = Math.min(ny, (cy + 1) * cell - r);
  return [nx, ny];
}
