// The screenshot scenes behind ?shot=start|play|blend|end. Each one plays the real
// rules forward from a fresh game with a fixed script, so the frame is what a real
// game looks like and the same seed always gives the same frame.
import { PHASE_OVER, advance, currentBlend, skipRound, startGame, submitGuess, tick } from './game.js';

const NOW = 100000;

/**
 * Stage `game` to the named scene and return the phase to draw.
 * start: the title screen. play: round 4 in progress, streak 2, first 3 letters typed.
 * blend: the reveal panel after a correct fuse. end: the game-over screen.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    startGame(game, NOW);
    solveRound(game, 2000);
    advance(game, NOW + 3000);
    solveRound(game, 4000);
    advance(game, NOW + 7000);
    tick(game, NOW + 7000 + 12500);
    game.typed = currentBlend(game).blend.slice(0, 3);
    return game.phase;
  }
  if (name === 'blend') {
    startGame(game, NOW);
    solveRound(game, 3000);
    return game.phase;
  }
  if (name === 'end') {
    startGame(game, NOW);
    const script = ['solve', 'solve', 'wrong', 'solve', 'skip', 'solve', 'timeout', 'solve', 'solve', 'wrong'];
    for (let i = 0; i < script.length; i += 1) {
      const move = script[i];
      if (move === 'solve') solveRound(game, 3000 + i * 500);
      else if (move === 'wrong') wrongOut(game);
      else if (move === 'skip') skipRound(game);
      else if (move === 'timeout') tick(game, game.roundStartedAt + 25000);
      advance(game, NOW + (i + 1) * 5000);
    }
    // Fixed totals so the end frame is identical for every seed.
    game.score = 1230;
    game.solved = 6;
    game.bestStreak = 3;
    game.fastestMs = 3000;
    return PHASE_OVER;
  }
  return game.phase;
}

function solveRound(game, elapsedMs) {
  const blend = currentBlend(game);
  game.typed = blend.blend;
  tick(game, game.roundStartedAt + elapsedMs);
  submitGuess(game, game.roundStartedAt + elapsedMs);
}

function wrongOut(game) {
  const blend = currentBlend(game);
  for (let i = 0; i < 3; i += 1) {
    game.typed = `ZZ${blend.blend.slice(2)}`;
    submitGuess(game, game.roundStartedAt + 1000 + i * 500);
  }
}
