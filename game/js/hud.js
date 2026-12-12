// hud.js — the top status strip: level name, timer, score, ember count, high score, messages.

export function drawHud(ctx, state, canvasW, highScore) {
  const h = 90;
  ctx.fillStyle = 'rgba(7,10,18,0.92)';
  ctx.fillRect(0, 0, canvasW, h);
  ctx.strokeStyle = 'rgba(124,138,194,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h); ctx.lineTo(canvasW, h);
  ctx.stroke();

  ctx.textBaseline = 'middle';

  // Level name — each level is a named cavern.
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Cavern ${state.level + 1}: ${state.levelName}`, 24, 34);

  ctx.fillStyle = '#9aa7dd';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`Torches found: ${state.embersFound}/${state.embersTotal}`, 24, 64);

  // Timer
  ctx.textAlign = 'center';
  const timeLeft = Math.max(0, Math.ceil(state.timeLeft));
  const urgent = timeLeft <= 15;
  ctx.fillStyle = urgent ? '#ff6b5e' : '#e8ecff';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`⌛ ${timeLeft}s`, canvasW / 2, 36);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#6f7aa8';
  ctx.fillText('time', canvasW / 2, 64);

  // Score
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7dfcb0';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`${state.score}`, canvasW - 24, 36);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#6f7aa8';
  ctx.fillText(`score  ·  best ${highScore}`, canvasW - 24, 64);
}

/** Centered overlay screens (title, win, level clear, game over). */
export function drawOverlay(ctx, state, canvasW, canvasH, highScore) {
  ctx.fillStyle = 'rgba(4,6,12,0.78)';
  ctx.fillRect(0, 0, canvasW, canvasH);
  ctx.textAlign = 'center';

  if (state.mode === 'title') {
    ctx.fillStyle = '#ffb040';
    ctx.font = 'bold 76px Georgia, serif';
    ctx.fillText('EMBERWAY', canvasW / 2, canvasH / 2 - 110);
    ctx.fillStyle = '#9aa7dd';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('The torchlit labyrinth of a thousand caverns', canvasW / 2, canvasH / 2 - 55);
    ctx.fillStyle = '#e8ecff';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Arrow keys / WASD — carry your torch through the maze', canvasW / 2, canvasH / 2 + 10);
    ctx.fillText('Gather glowing embers, reach the green beacon before time burns out', canvasW / 2, canvasH / 2 + 42);
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 26px Georgia, serif';
    if (Math.floor(state.titlePulse * 2) % 2 === 0) {
      ctx.fillText('Press ENTER to light your torch', canvasW / 2, canvasH / 2 + 110);
    }
    if (highScore > 0) {
      ctx.fillStyle = '#7dfcb0';
      ctx.font = '18px Georgia, serif';
      ctx.fillText(`Best run: ${highScore}`, canvasW / 2, canvasH / 2 + 160);
    }
  } else if (state.mode === 'levelClear') {
    ctx.fillStyle = '#7dfcb0';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText(`Cavern ${state.level + 1} cleared!`, canvasW / 2, canvasH / 2 - 60);
    ctx.fillStyle = '#e8ecff';
    ctx.font = '22px Georgia, serif';
    ctx.fillText(`Time bonus +${state.lastTimeBonus}   ·   Embers +${state.lastEmberScore}`, canvasW / 2, canvasH / 2);
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('Press ENTER to descend deeper', canvasW / 2, canvasH / 2 + 70);
  } else if (state.mode === 'win') {
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('YOU REACHED DAYLIGHT', canvasW / 2, canvasH / 2 - 80);
    ctx.fillStyle = '#e8ecff';
    ctx.font = '24px Georgia, serif';
    ctx.fillText(`All ${state.level + 1} caverns conquered — final score ${state.score}`, canvasW / 2, canvasH / 2 - 10);
    ctx.fillStyle = '#7dfcb0';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(`Best run: ${highScore}`, canvasW / 2, canvasH / 2 + 40);
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('Press ENTER for a new expedition', canvasW / 2, canvasH / 2 + 110);
  } else if (state.mode === 'gameOver') {
    ctx.fillStyle = '#ff6b5e';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.fillText('YOUR TORCH DIED', canvasW / 2, canvasH / 2 - 70);
    ctx.fillStyle = '#e8ecff';
    ctx.font = '22px Georgia, serif';
    ctx.fillText(`The dark took you in cavern ${state.level + 1} — score ${state.score}`, canvasW / 2, canvasH / 2 - 10);
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('Press ENTER to relight the torch', canvasW / 2, canvasH / 2 + 60);
  }
}
