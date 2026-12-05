// Boot and the one loop: input is read every frame, the timer advances with the
// clock, and the renderer paints what is there. The game moves between four screens:
// title, play, reveal and game over.
//
// ?seed=N fixes the dealt rounds. ?shot=start|play|blend|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { ACTION_CONFIRM, ACTION_HINT, ACTION_MUTE, ACTION_SKIP, createInput } from './input.js';
import { createAudio } from './audio.js';
import { PHASE_OVER, PHASE_PLAY, PHASE_REVEAL, PHASE_TITLE, advance, createGame, currentBlend, startGame, submitGuess, tick, useHint, skipRound } from './game.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer();
const audio = createAudio();
const muteBtn = document.getElementById('mute-btn');

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

game.best = readBest();

// Debug handle for headless playtests (read-only state inspection).
window.__blendworks = { game };

function announce(message) {
  status.textContent = message;
}

function onKey(letter) {
  if (game.phase !== PHASE_PLAY) return;
  audio.unlock();
  if (letter === '\b' || letter === '⌫') {
    game.typed = game.typed.slice(0, -1);
    return;
  }
  const blend = currentBlend(game);
  if (game.typed.length < blend.blend.length) {
    game.typed += letter;
    audio.key();
  }
}

const input = createInput(onKey);

function handleActions() {
  const actions = input.takeActions();
  if (actions & ACTION_MUTE) {
    const muted = audio.toggleMute();
    muteBtn.textContent = muted ? '♪ Muted' : '♪ Sound on';
    return;
  }
  if (actions & ACTION_CONFIRM) {
    audio.unlock();
    audio.click();
    if (game.phase === PHASE_TITLE) {
      startGame(game, performance.now());
      announce(`Playing. Round 1 of 10. Fuse ${currentBlend(game).a} and ${currentBlend(game).b}.`);
    } else if (game.phase === PHASE_REVEAL) {
      const more = advance(game, performance.now());
      if (!more) {
        if (game.score > 0) saveBest(game.score);
        audio.fanfare();
        announce(`Game over. Score ${game.score}.`);
      }
    } else if (game.phase === PHASE_OVER) {
      startGame(game, performance.now());
      announce('Playing again. Round 1 of 10.');
    } else if (game.phase === PHASE_PLAY) {
      const result = submitGuess(game, performance.now());
      if (result === 'correct') {
        audio.correct();
        announce(`Fused! ${currentBlend(game).blend}. Plus ${game.lastGain} points.`);
      } else if (result === 'wrong') {
        audio.wrong();
        announce(game.message);
      } else if (result === 'round-over') {
        audio.timeout();
        announce(game.message);
      }
    }
  }
  if (actions & ACTION_HINT && game.phase === PHASE_PLAY) {
    if (useHint(game)) {
      audio.click();
      game.typed = game.hintLetter;
      announce(game.message);
    }
  }
  if (actions & ACTION_SKIP && game.phase === PHASE_PLAY) {
    if (skipRound(game)) {
      audio.wrong();
      announce(game.message);
    }
  }
}

function runShot(name) {
  const phase = stageShot(name, game);
  if (phase === PHASE_OVER) {
    game.best = Math.max(game.best, game.score);
  }
  let painted = 0;
  function paint() {
    renderer.draw(game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.phase === PHASE_PLAY) {
      // Freeze the clock while hidden: shift the round start forward by the hidden span.
      game.roundStartedAt += performance.now() - last;
    }
  });

  function frame(now) {
    requestAnimationFrame(frame);
    handleActions();
    if (game.phase === PHASE_PLAY) {
      const timedOut = tick(game, now);
      if (timedOut) {
        audio.timeout();
        announce(game.message);
      }
    }
    renderer.draw(game);
    last = now;
  }

  announce('Blendworks. Press Enter or click to start the furnace.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
