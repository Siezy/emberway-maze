// maze.js — seeded maze generation (recursive backtracker) + ember and exit placement.
// Deterministic per level: the same level number always builds the same maze.

/** xorshift32 PRNG from a numeric seed. */
export function makeRng(seed) {
  let s = seed | 0 || 1;
  return () => {
    s ^= s << 13; s |= 0;
    s ^= s >>> 17;
    s ^= s << 5; s |= 0;
    return ((s >>> 0) / 4294967296);
  };
}

/**
 * Build a perfect maze with the recursive-backtracker algorithm.
 * walls[y][x] = { n, s, e, w } booleans (true = wall present on that side).
 * Returns { walls, start, exit, embers }.
 */
export function generateMaze(cols, rows, seed) {
  const rng = makeRng(seed);
  const walls = [];
  for (let y = 0; y < rows; y++) {
    const row = [];
    for (let x = 0; x < cols; x++) row.push({ n: true, s: true, e: true, w: true });
    walls.push(row);
  }
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  const stack = [[0, 0]];
  visited[0][0] = true;
  const dirs = [
    { dx: 0, dy: -1, side: 'n', opp: 's' },
    { dx: 0, dy: 1, side: 's', opp: 'n' },
    { dx: 1, dy: 0, side: 'e', opp: 'w' },
    { dx: -1, dy: 0, side: 'w', opp: 'e' },
  ];
  while (stack.length > 0) {
    const [cx, cy] = stack[stack.length - 1];
    const options = [];
    for (const d of dirs) {
      const nx = cx + d.dx, ny = cy + d.dy;
      if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !visited[ny][nx]) options.push(d);
    }
    if (options.length === 0) { stack.pop(); continue; }
    const d = options[Math.floor(rng() * options.length)];
    const nx = cx + d.dx, ny = cy + d.dy;
    walls[cy][cx][d.side] = false;
    walls[ny][nx][d.opp] = false;
    visited[ny][nx] = true;
    stack.push([nx, ny]);
  }
  // Braid: knock down ~10% of walls so the maze has loops (less dead-endy, better flow).
  const braids = Math.floor(cols * rows * 0.10);
  for (let i = 0; i < braids; i++) {
    const x = Math.floor(rng() * cols), y = Math.floor(rng() * rows);
    const closed = ['n', 's', 'e', 'w'].filter((s) => walls[y][x][s]);
    if (closed.length === 0) continue;
    const side = closed[Math.floor(rng() * closed.length)];
    const map = { n: [0, -1, 's'], s: [0, 1, 'n'], e: [1, 0, 'w'], w: [-1, 0, 'e'] };
    const [dx, dy, opp] = map[side];
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
    walls[y][x][side] = false;
    walls[ny][nx][opp] = false;
  }
  // Start top-left, exit far corner (bottom-right).
  const start = { x: 0, y: 0 };
  const exit = { x: cols - 1, y: rows - 1 };
  // Sprinkle embers on open cells (not start/exit).
  const embers = [];
  const target = Math.floor(cols * rows * 0.22);
  let guard = 0;
  while (embers.length < target && guard++ < target * 30) {
    const x = 1 + Math.floor(rng() * (cols - 2));
    const y = 1 + Math.floor(rng() * (rows - 2));
    if ((x === exit.x && y === exit.y) || (x === start.x && y === start.y)) continue;
    if (embers.some((e) => e.x === x && e.y === y)) continue;
    embers.push({ x, y, phase: rng() * Math.PI * 2 });
  }
  return { walls, start, exit, embers, cols, rows };
}

/** Breadth-first path length from start to exit — used for par scoring. */
export function shortestPathLength(maze) {
  const { walls, start, exit, cols, rows } = maze;
  const dist = Array.from({ length: rows }, () => Array(cols).fill(-1));
  const q = [[start.x, start.y]];
  dist[start.y][start.x] = 0;
  const moves = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  while (q.length > 0) {
    const [x, y] = q.shift();
    for (const side of ['n', 's', 'e', 'w']) {
      if (walls[y][x][side]) continue;
      const nx = x + moves[side][0], ny = y + moves[side][1];
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || dist[ny][nx] !== -1) continue;
      dist[ny][nx] = dist[y][x] + 1;
      q.push([nx, ny]);
    }
  }
  return dist[exit.y][exit.x];
}
