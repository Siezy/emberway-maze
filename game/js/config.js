// config.js — EmberWay tuning constants: canvas, maze sizing per level, torch light, scoring.
export const CONFIG = {
  width: 1280,
  height: 900,
  mazeCols: 25,
  mazeRows: 15,
  cell: 40,            // px per maze cell
  hudHeight: 90,       // top HUD strip
  playerSpeed: 165,    // px/s
  torchRadius: 150,    // base torch light radius (px)
  torchFlicker: 0.06,  // fraction of flicker
  embersPerCell: 0.25, // avg embers per open cell
  emberScore: 10,
  timeBonusPerSec: 5,
  levels: 6,
  startSeconds: 120,
};

// Maze size grows slightly per level (0-indexed).
export function levelDims(level) {
  const cols = CONFIG.mazeCols + Math.min(level, 4) * 2;
  const rows = CONFIG.mazeRows + Math.min(level, 4);
  return { cols, rows };
}

export function levelSeconds(level) {
  return Math.max(55, CONFIG.startSeconds - level * 12);
}
