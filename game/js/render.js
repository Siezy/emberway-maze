// render.js — EmberWay's painter: torchlit stone labyrinth with warm ember glow,
// cold basalt walls, torch flicker, floating ember particles and a beacon exit.

export function drawWorld(ctx, state, t) {
  const { maze, player, cell, torchRadius, embersLeft, exitGlow, visited } = state;
  const boardW = maze.cols * cell, boardH = maze.rows * cell;

  // Deep cave background.
  const bg = ctx.createRadialGradient(boardW / 2, boardH / 2, 80, boardW / 2, boardH / 2, boardW * 0.7);
  bg.addColorStop(0, '#161b2c');
  bg.addColorStop(1, '#080a14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, boardW, boardH);

  drawFloors(ctx, maze, cell);
  drawVisitedTrail(ctx, visited, cell, t);
  drawExitBeacon(ctx, maze.exit, cell, t, exitGlow);
  drawEmbers(ctx, maze.embers, embersLeft, cell, t);
  drawWalls(ctx, maze, cell);
  drawTorchLight(ctx, player, torchRadius, boardW, boardH, t, visited, cell);
  drawPlayer(ctx, player, t);
  drawFloatingSparks(ctx, state.sparks, t);
}

function drawFloors(ctx, maze, cell) {
  for (let y = 0; y < maze.rows; y++) {
    for (let x = 0; x < maze.cols; x++) {
      // Checker-flavored stone with slight variance from a hash of the coordinates.
      const h = (x * 73856093 ^ y * 19349663) >>> 0;
      const shade = 26 + (h % 9);
      ctx.fillStyle = `rgb(${shade + 8},${shade + 6},${shade + 14})`;
      ctx.fillRect(x * cell, y * cell, cell, cell);
      if (h % 11 === 0) { // crackle detail
        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        ctx.fillRect(x * cell + 6, y * cell + 8, cell - 14, 2);
      }
    }
  }
}

/** Warm afterglow on cells the torchbearer already walked — a visible trail through the dark. */
function drawVisitedTrail(ctx, visited, cell, t) {
  if (!visited) return;
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.7);
  for (const key of visited) {
    const [x, y] = key.split(',').map(Number);
    const g = ctx.createRadialGradient(x * cell + cell / 2, y * cell + cell / 2, 2, x * cell + cell / 2, y * cell + cell / 2, cell * 0.75);
    g.addColorStop(0, `rgba(255,150,60,${0.13 + 0.05 * pulse})`);
    g.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x * cell - cell * 0.3, y * cell - cell * 0.3, cell * 1.6, cell * 1.6);
  }
}

function drawWalls(ctx, maze, cell) {
  ctx.lineCap = 'round';
  for (let y = 0; y < maze.rows; y++) {
    for (let x = 0; x < maze.cols; x++) {
      const w = maze.walls[y][x];
      const px = x * cell, py = y * cell;
      // Dark mortar under-stroke then warm-edged stone stroke.
      ctx.strokeStyle = '#04060b';
      ctx.lineWidth = 9;
      strokeCellWalls(ctx, w, px, py, cell);
      ctx.strokeStyle = '#4a5578';
      ctx.lineWidth = 5;
      strokeCellWalls(ctx, w, px, py, cell);
      ctx.strokeStyle = '#7c8ac2';
      ctx.lineWidth = 2;
      strokeCellWalls(ctx, w, px, py, cell);
    }
  }
}

function strokeCellWalls(ctx, w, px, py, cell) {
  ctx.beginPath();
  if (w.n) { ctx.moveTo(px, py); ctx.lineTo(px + cell, py); }
  if (w.s) { ctx.moveTo(px, py + cell); ctx.lineTo(px + cell, py + cell); }
  if (w.w) { ctx.moveTo(px, py); ctx.lineTo(px, py + cell); }
  if (w.e) { ctx.moveTo(px + cell, py); ctx.lineTo(px + cell, py + cell); }
  ctx.stroke();
}

function drawExitBeacon(ctx, exit, cell, t, glow) {
  const cx = exit.x * cell + cell / 2, cy = exit.y * cell + cell / 2;
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, cell * 1.4 * glow);
  g.addColorStop(0, `rgba(120,255,190,${0.9 * pulse})`);
  g.addColorStop(0.4, `rgba(60,220,160,${0.35 * pulse})`);
  g.addColorStop(1, 'rgba(60,220,160,0)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - cell * 2, cy - cell * 2, cell * 4, cell * 4);
  // Portal ring
  ctx.strokeStyle = `rgba(160,255,210,${0.6 + 0.3 * pulse})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 12 + 3 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#eafff4';
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawEmbers(ctx, embers, embersLeft, cell, t) {
  for (const e of embers) {
    if (!embersLeft.has(`${e.x},${e.y}`)) continue;
    const cx = e.x * cell + cell / 2;
    const cy = e.y * cell + cell / 2;
    const bob = Math.sin(t * 2.4 + e.phase) * 3;
    const g = ctx.createRadialGradient(cx, cy + bob, 1, cx, cy + bob, 12);
    g.addColorStop(0, 'rgba(255,200,90,0.95)');
    g.addColorStop(0.5, 'rgba(255,140,50,0.45)');
    g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 12, cy - 12 + bob, 24, 24);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(cx, cy + bob, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTorchLight(ctx, player, radius, boardW, boardH, t, visited, cell) {
  const flick = 1 + 0.05 * Math.sin(t * 11) + 0.03 * Math.sin(t * 23 + 1.7);
  const r = radius * flick;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  const g = ctx.createRadialGradient(player.x, player.y, r * 0.18, player.x, player.y, r);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.30)');
  g.addColorStop(1, 'rgba(0,0,0,0.86)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, boardW, boardH);
  // Warm tint over the lit area.
  ctx.globalCompositeOperation = 'source-over';
  const warm = ctx.createRadialGradient(player.x, player.y, 4, player.x, player.y, r * 0.8);
  warm.addColorStop(0, 'rgba(255,170,70,0.20)');
  warm.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, boardW, boardH);
  ctx.restore();
}

function drawPlayer(ctx, player, t) {
  const bob = player.moving ? Math.sin(player.anim) * 1.6 : Math.sin(t * 2) * 0.8;
  // Torch flame above the bearer's head.
  const fx = player.x + player.facing.x * 4;
  const fy = player.y - 16 + bob;
  const flame = ctx.createRadialGradient(fx, fy, 1, fx, fy, 10);
  flame.addColorStop(0, '#fff3c8');
  flame.addColorStop(0.4, '#ffb040');
  flame.addColorStop(1, 'rgba(255,110,30,0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.arc(fx, fy, 10, 0, Math.PI * 2);
  ctx.fill();
  // Cloak body.
  ctx.fillStyle = '#2b3350';
  ctx.strokeStyle = '#9aa7dd';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(player.x, player.y + bob * 0.4, player.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Hood highlight showing facing.
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(player.x + player.facing.x * 5, player.y + bob * 0.4 + player.facing.y * 5, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawFloatingSparks(ctx, sparks, t) {
  for (const s of sparks) {
    const a = Math.max(0, s.life / s.maxLife);
    ctx.fillStyle = `rgba(255,${160 + Math.floor(60 * a)},80,${0.7 * a})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }
}
