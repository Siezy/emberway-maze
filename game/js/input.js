// input.js — keyboard state tracking (arrow keys + WASD) and Enter/confirm presses.

const held = new Set();
let confirmPressed = false;
let restartPressed = false;

const MOVE_KEYS = new Set([
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'KeyW', 'KeyA', 'KeyS', 'KeyD',
]);

export function initInput(target = window) {
  target.addEventListener('keydown', (e) => {
    if (MOVE_KEYS.has(e.code) || e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyR') e.preventDefault();
    if (e.code === 'Enter' || e.code === 'Space') {
      if (!e.repeat) confirmPressed = true;
    }
    if (e.code === 'KeyR' && !e.repeat) restartPressed = true;
    if (MOVE_KEYS.has(e.code)) held.add(e.code);
  });
  target.addEventListener('keyup', (e) => {
    held.delete(e.code);
  });
  target.addEventListener('blur', () => held.clear());
}

/** Normalised movement vector from currently held keys. */
export function moveVector() {
  let x = 0, y = 0;
  if (held.has('ArrowLeft') || held.has('KeyA')) x -= 1;
  if (held.has('ArrowRight') || held.has('KeyD')) x += 1;
  if (held.has('ArrowUp') || held.has('KeyW')) y -= 1;
  if (held.has('ArrowDown') || held.has('KeyS')) y += 1;
  return { x, y };
}

export function takeConfirm() {
  const v = confirmPressed;
  confirmPressed = false;
  return v;
}

export function takeRestart() {
  const v = restartPressed;
  restartPressed = false;
  return v;
}
