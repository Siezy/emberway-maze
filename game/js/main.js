// main.js — EmberWay game loop and state machine: title → play → levelClear → … → win / gameOver.

import { CONFIG, levelDims, levelSeconds } from './config.js';
import { generateMaze, shortestPathLength } from './maze.js';
import { createPlayer, updatePlayer } from './player.js';
import { drawWorld } from './render.js';
import { drawHud, drawOverlay } from './hud.js';
import { initInput, moveVector, takeConfirm, takeRestart } from './input.js';

const HIGH_SCORE_KEY = 'emberway-highscore';
const LEVEL_NAMES = ['Glowworm Hollow', 'Whispering Vault', 'The Sunken Gallery',
  'Serpent Warp', 'Hall of Murmurs', 'The Last Descent'];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function loadHighScore() {
  try { return Number(sessionStorage.getItem(HIGH_SCORE_KEY)) || 0; } catch { return 0; }
}
function saveHighScore(v) {
  try { sessionStorage.setItem(HIGH_SCORE_KEY, String(v)); } catch { /* ignore */ }
}

const state = {
  mode: 'title',           // title | play | levelClear | win | gameOver
  level: 0,
  maze: null,
  cell: CONFIG.cell,
  player: null,
  score: 0,
  timeLeft: 0,
  levelName: LEVEL_NAMES[0],
  embersLeft: new Set(),
  embersFound: 0,
  embersTotal: 0,
  visited: new Set(),
  sparks: [],
  exitGlow: 1,
  torchRadius: CONFIG.torchRadius,
  titlePulse: 0,
  lastTimeBonus: 0,
  lastEmberScore: 0,
  highScore: loadHighScore(),
};

function buildLevel(level) {
  const { cols, rows } = levelDims(level);
  const maze = generateMaze(cols, rows, 0xBEEF + level * 7919);
  maze.par = shortestPathLength(maze);
  state.maze = maze;
  state.cell = Math.floor(Math.min((CONFIG.width) / cols, (CONFIG.height - CONFIG.hudHeight) / rows));
  state.cell = Math.max(state.cell, 20);
  state.player = createPlayer(maze.start.x, maze.start.y, state.cell);
  state.embersLeft = new Set(maze.embers.map((e) => `${e.x},${e.y}`));
  state.embersFound = 0;
  state.embersTotal = maze.embers.length;
  state.timeLeft = levelSeconds(level);
  state.levelName = LEVEL_NAMES[level % LEVEL_NAMES.length];
  state.sparks = [];
  state.visited = new Set();
  state.torchRadius = CONFIG.torchRadius;
}

function spawnSparks(x, y, count) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 30 + Math.random() * 70;
    state.sparks.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      size: 1.5 + Math.random() * 2, life: 0.7 + Math.random() * 0.5,
      maxLife: 1.2,
    });
  }
}

function updateSparks(dt) {
  for (const s of state.sparks) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 60 * dt;
    s.life -= dt;
  }
  state.sparks = state.sparks.filter((s) => s.life > 0);
}

function startRun() {
  state.level = 0;
  state.score = 0;
  buildLevel(state.level);
  state.mode = 'play';
}

function updatePlay(dt) {
  const mv = moveVector();
  const speed = CONFIG.playerSpeed;
  updatePlayer(state.player, mv.x * speed, mv.y * speed, dt, state.maze, state.cell);
  state.visited.add(`${Math.floor(state.player.x / state.cell)},${Math.floor(state.player.y / state.cell)}`);

  // Collect embers.
  const cx = Math.floor(state.player.x / state.cell);
  const cy = Math.floor(state.player.y / state.cell);
  const key = `${cx},${cy}`;
  if (state.embersLeft.has(key)) {
    state.embersLeft.delete(key);
    state.embersFound++;
    state.score += CONFIG.emberScore;
    state.torchRadius = Math.min(CONFIG.torchRadius + state.embersFound * 3, 240);
    spawnSparks(state.player.x, state.player.y, 12);
  }

  // Exit reached?
  const exit = state.maze.exit;
  if (cx === exit.x && cy === exit.y) {
    const parTime = state.maze.par * 0.9;
    const used = levelSeconds(state.level) - state.timeLeft;
    const efficiency = Math.max(0, Math.round((parTime / Math.max(used, 1)) * 100));
    state.lastEmberScore = state.embersFound * CONFIG.emberScore;
    state.lastTimeBonus = Math.round(state.timeLeft * CONFIG.timeBonusPerSec) + efficiency;
    state.score += state.lastTimeBonus;
    if (state.level + 1 >= CONFIG.levels) {
      state.mode = 'win';
      finishRun();
    } else {
      state.mode = 'levelClear';
    }
    return;
  }

  // Timer.
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.mode = 'gameOver';
  }
}

function finishRun() {
  if (state.score > state.highScore) {
    state.highScore = state.score;
    saveHighScore(state.highScore);
  }
}

function update(dt) {
  if (state.mode === 'title') {
    state.titlePulse += dt;
    if (takeConfirm()) startRun();
  } else if (state.mode === 'play') {
    if (takeRestart()) { // R restarts the current run from cavern 1
      startRun();
      return;
    }
    updatePlay(dt);
  } else if (state.mode === 'levelClear') {
    if (takeConfirm()) {
      state.level++;
      buildLevel(state.level);
      state.mode = 'play';
    }
  } else if (state.mode === 'win' || state.mode === 'gameOver') {
    if (takeConfirm()) {
      state.mode = 'title';
    }
  }
  updateSparks(dt);
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  update(dt);
  drawFrame(now / 1000);
  requestAnimationFrame(frame);
}

function drawFrame(t) {
  ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
  // Board area background.
  ctx.fillStyle = '#05060c';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.save();
  ctx.translate(0, CONFIG.hudHeight);
  if (state.mode === 'title') {
    // Show the first cavern dimly behind the title.
    drawWorld(ctx, state, t);
  } else {
    drawWorld(ctx, state, t);
    drawHud(ctx, state, CONFIG.width, state.highScore);
    ctx.restore();
    if (state.mode !== 'play') drawOverlay(ctx, state, CONFIG.width, CONFIG.height, state.highScore);
    return;
  }
  ctx.restore();
  drawOverlay(ctx, state, CONFIG.width, CONFIG.height, state.highScore);
}

initInput();
buildLevel(0); // pre-build a maze so the title screen has a live backdrop
window.__state = state; // test hook
requestAnimationFrame(frame);
