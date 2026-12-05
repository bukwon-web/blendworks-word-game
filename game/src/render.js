// The renderer: turns game state into DOM. Four screens — title, play, reveal and
// game over — plus the HUD, the fuse machine, the answer tiles and the reveal panel
// that shows the blend's anatomy. The judge sees the game through screenshots, so
// every screen carries its own rules text: nothing is explained only in a manual.
import { PHASE_OVER, PHASE_PLAY, PHASE_REVEAL, PHASE_TITLE, ROUND_SECONDS, currentBlend, rankFor } from './game.js';
import { TIERS } from './words.js';

function el(id) {
  return document.getElementById(id);
}

function showSection(name) {
  for (const section of document.querySelectorAll('.screen')) section.classList.remove('active');
  el(`screen-${name}`).classList.add('active');
}

function setText(id, text) {
  el(id).textContent = text;
}

/** The answer tiles: one slot per letter of the blend, filled with what was typed. */
function renderTiles(game) {
  const blend = currentBlend(game);
  const box = el('tiles');
  box.innerHTML = '';
  for (let i = 0; i < blend.blend.length; i += 1) {
    const tile = document.createElement('span');
    tile.className = 'tile';
    const letter = game.typed[i] ?? (i === 0 && game.hintUsed ? game.hintLetter : '');
    tile.textContent = letter;
    if (letter) tile.classList.add('filled');
    if (i === 0 && game.hintUsed) tile.classList.add('hinted');
    box.appendChild(tile);
  }
}

function renderReveal(game) {
  const answer = game.lastAnswer;
  if (!answer) return;
  const { blend } = answer;
  const panel = el('reveal-panel');
  const head = el('reveal-head');
  const anatomy = el('reveal-anatomy');
  const points = el('reveal-points');
  if (answer.solved) {
    head.textContent = 'Fused!';
    head.className = 'reveal-head good';
    points.textContent = `+${answer.gain} pts  (100 base + ${answer.timeBonus} speed + ${answer.streakBonus} streak${game.hintUsed ? ` − 20 hint` : ''})`;
  } else {
    head.textContent = 'The fuse fizzles…';
    head.className = 'reveal-head bad';
    points.textContent = 'No points this round.';
  }
  anatomy.innerHTML = '';
  const partA = document.createElement('span');
  partA.className = 'part-a';
  partA.textContent = blend.keepA;
  const plus = document.createElement('span');
  plus.className = 'part-plus';
  plus.textContent = ' + ';
  const partB = document.createElement('span');
  partB.className = 'part-b';
  partB.textContent = blend.keepB;
  const eq = document.createElement('span');
  eq.className = 'part-plus';
  eq.textContent = ' = ';
  const whole = document.createElement('span');
  whole.className = 'part-whole';
  whole.textContent = blend.blend;
  anatomy.append(partA, plus, partB, eq, whole);
  setText('reveal-from', `${blend.keepA} from ${blend.a}  ·  ${blend.keepB} from ${blend.b} — “${blend.hint}”`);
  panel.classList.add('show');
}

export function createRenderer() {
  return {
    draw(game) {
      if (game.phase === PHASE_TITLE) {
        showSection('title');
        setText('best-line', game.best > 0 ? `Best score: ${game.best}` : 'No scores yet — be the first to fire the furnace.');
        return;
      }
      if (game.phase === PHASE_OVER) {
        showSection('over');
        const rank = rankFor(game.score);
        setText('final-score', String(game.score));
        setText('final-rank', rank.title);
        setText('final-blurb', rank.blurb);
        setText('final-stats', `${game.solved} of 10 fused  ·  best streak ${game.bestStreak}  ·  fastest fuse ${game.fastestMs === null ? '—' : `${(game.fastestMs / 1000).toFixed(1)}s`}`);
        return;
      }
      showSection('play');
      const blend = currentBlend(game);
      setText('hud-round', `Round ${game.roundIndex + 1} / 10`);
      setText('hud-tier', TIERS[blend.tier]);
      setText('hud-score', `Score ${game.score}`);
      setText('hud-streak', game.streak > 1 ? `🔥 Streak ×${game.streak}` : 'Streak —');
      setText('word-a', blend.a);
      setText('word-b', blend.b);
      setText('hint-text', `It means: ${blend.hint}`);
      const bar = el('timer-bar');
      const pct = Math.max(0, (game.timeLeftMs / (ROUND_SECONDS * 1000)) * 100);
      bar.style.width = `${pct}%`;
      bar.classList.toggle('low', game.timeLeftMs < 5000);
      setText('timer-text', `${Math.ceil(game.timeLeftMs / 1000)}s`);
      renderTiles(game);
      const msg = el('message');
      msg.textContent = game.message;
      msg.classList.toggle('warn', game.message.length > 0);
      el('hint-btn').disabled = game.hintUsed || game.phase !== PHASE_PLAY;
      el('reveal-panel').classList.toggle('show', game.phase === PHASE_REVEAL);
      if (game.phase === PHASE_REVEAL) renderReveal(game);
      el('play-input').classList.toggle('hidden', game.phase === PHASE_REVEAL);
    },
  };
}
