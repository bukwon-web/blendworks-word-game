// The game state: 10 rounds, one blend each, scored on speed and streak.
// A round ends on a correct guess, on the third wrong guess, on skip, or when its
// 25-second timer runs out. Pure logic: no DOM, no sound, so it can be tested headless.
import { pickRounds } from './words.js';

export const ROUND_SECONDS = 25;
export const ROUNDS_PER_GAME = 10;
export const MAX_WRONG = 3;
export const HINT_COST = 20;

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_REVEAL = 'reveal';
export const PHASE_OVER = 'over';

export function createGame(random) {
  const rounds = pickRounds(random);
  return {
    phase: PHASE_TITLE,
    rounds,
    roundIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    fastestMs: null,
    typed: '',
    wrong: 0,
    hintUsed: false,
    hintLetter: '',
    timeLeftMs: ROUND_SECONDS * 1000,
    roundStartedAt: 0,
    lastGain: 0,
    lastAnswer: null,
    message: '',
    best: 0,
  };
}

export function currentBlend(game) {
  return game.rounds[game.roundIndex];
}

export function startGame(game, now) {
  game.phase = PHASE_PLAY;
  game.roundIndex = 0;
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.solved = 0;
  game.fastestMs = null;
  game.lastGain = 0;
  game.lastAnswer = null;
  game.message = '';
  beginRound(game, now);
}

export function beginRound(game, now) {
  game.typed = '';
  game.wrong = 0;
  game.hintUsed = false;
  game.hintLetter = '';
  game.timeLeftMs = ROUND_SECONDS * 1000;
  game.roundStartedAt = now;
  game.phase = PHASE_PLAY;
}

function pointsFor(game, elapsedMs) {
  const timeBonus = Math.round(100 * Math.max(0, game.timeLeftMs / (ROUND_SECONDS * 1000)));
  const streakBonus = Math.min(50, Math.max(0, game.streak) * 10);
  const gain = 100 + timeBonus + streakBonus - (game.hintUsed ? HINT_COST : 0);
  return { gain: Math.max(0, gain), timeBonus, streakBonus };
}

/** Submit the typed word. Returns 'correct' | 'wrong' | 'round-over' | 'ignored'. */
export function submitGuess(game, now) {
  if (game.phase !== PHASE_PLAY) return 'ignored';
  const guess = game.typed.trim().toUpperCase();
  if (guess.length === 0) return 'ignored';
  const blend = currentBlend(game);
  if (guess === blend.blend) {
    const elapsed = now - game.roundStartedAt;
    const { gain, timeBonus, streakBonus } = pointsFor(game, elapsed);
    game.score += gain;
    game.lastGain = gain;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.solved += 1;
    if (game.fastestMs === null || elapsed < game.fastestMs) game.fastestMs = elapsed;
    game.lastAnswer = { blend, gain, timeBonus, streakBonus, solved: true };
    game.phase = PHASE_REVEAL;
    game.message = '';
    return 'correct';
  }
  game.wrong += 1;
  game.typed = '';
  if (game.wrong >= MAX_WRONG) {
    game.streak = 0;
    game.lastGain = 0;
    game.lastAnswer = { blend, gain: 0, timeBonus: 0, streakBonus: 0, solved: false };
    game.phase = PHASE_REVEAL;
    game.message = `Out of tries — it was ${blend.blend}.`;
    return 'round-over';
  }
  game.message = `Not quite — ${MAX_WRONG - game.wrong} ${MAX_WRONG - game.wrong === 1 ? 'try' : 'tries'} left.`;
  return 'wrong';
}

/** Reveal the first letter of the answer. Costs HINT_COST points from the round's gain. */
export function useHint(game) {
  if (game.phase !== PHASE_PLAY || game.hintUsed) return false;
  game.hintUsed = true;
  game.hintLetter = currentBlend(game).blend[0];
  game.message = `Hint: it starts with ${game.hintLetter}. (−${HINT_COST} pts)`;
  return true;
}

export function skipRound(game) {
  if (game.phase !== PHASE_PLAY) return false;
  game.streak = 0;
  game.lastGain = 0;
  game.lastAnswer = { blend: currentBlend(game), gain: 0, timeBonus: 0, streakBonus: 0, solved: false };
  game.phase = PHASE_REVEAL;
  game.message = `Skipped — it was ${currentBlend(game).blend}.`;
  return true;
}

/** Advance the clock; returns true when the round just timed out. */
export function tick(game, now) {
  if (game.phase !== PHASE_PLAY) return false;
  const elapsed = now - game.roundStartedAt;
  game.timeLeftMs = Math.max(0, ROUND_SECONDS * 1000 - elapsed);
  if (game.timeLeftMs <= 0) {
    game.streak = 0;
    game.lastGain = 0;
    game.lastAnswer = { blend: currentBlend(game), gain: 0, timeBonus: 0, streakBonus: 0, solved: false };
    game.phase = PHASE_REVEAL;
    game.message = `Time! It was ${currentBlend(game).blend}.`;
    return true;
  }
  return false;
}

/** Move on from a reveal: next round, or game over after round 10. Returns false at game over. */
export function advance(game, now) {
  if (game.phase !== PHASE_REVEAL) return true;
  if (game.roundIndex + 1 >= ROUNDS_PER_GAME) {
    game.phase = PHASE_OVER;
    if (game.score > game.best) game.best = game.score;
    return false;
  }
  game.roundIndex += 1;
  beginRound(game, now);
  return true;
}

export function rankFor(score) {
  if (score >= 1400) return { title: 'Master Blender', blurb: 'The factory is yours. Every fuse, first try.' };
  if (score >= 1000) return { title: 'Wordsmith', blurb: 'Clean fuses, quick hands — the words obey you.' };
  if (score >= 600) return { title: 'Journeyman', blurb: 'The machine hums for you. A few more shifts and it sings.' };
  return { title: 'Apprentice', blurb: 'The furnace is warm. Come back and fuse again.' };
}
