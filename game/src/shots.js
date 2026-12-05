// The screenshot scenes behind ?shot=title|play|bench|end. Each plays the real rules forward
// from a seeded night with a simple autopilot (pickWord: the longest word on the list the worn
// keyboard can still pay for), so every frame is a state the game really reaches.

import { createGame, startNight, typeKey, sendWord, chooseRepair, skipTelegram, currentTelegram, PHASE } from './game.js';
import { WORD_LISTS } from './wordLists.js';
import { checkWord } from './validate.js';
import { chargesNeeded } from './keyboard.js';

/** How much a word drains keys that are already low: the autopilot avoids burning last charges. */
function strain(game, word) {
  let cost = 0;
  for (const [letter, n] of Object.entries(chargesNeeded(word))) {
    const left = game.keys[letter].charges - n;
    if (left <= 0) cost += 3;
    else if (left === 1) cost += 1;
  }
  return cost;
}

/** The autopilot's choice for the current telegram, or null when nothing on the list fits. */
export function pickWord(game, { greedy = false } = {}) {
  const telegram = currentTelegram(game);
  let best = null;
  let bestValue = -Infinity;
  const codeLetter = telegram.code ? telegram.code[game.wired.length] : null;
  for (const word of WORD_LISTS[telegram.category]) {
    if (!checkWord(word, telegram, game.keys, game.sent).ok) continue;
    const codeBonus = word[0] === codeLetter ? 5 : 0;
    const value = codeBonus + (greedy
      ? word.length * 3 - strain(game, word) * 0.5
      : Math.min(word.length, 6) - strain(game, word) * 2 - (word.length > 6 ? 0.5 * (word.length - 6) : 0));
    if (value > bestValue) { bestValue = value; best = word; }
  }
  return best;
}

/** Type and send one word through the real moves. */
function wire(game, word) {
  for (const ch of word) typeKey(game, ch);
  return sendWord(game);
}

/** Play the current telegram to delivery with the autopilot; returns false if it got stuck. */
function playTelegram(game, timeUsed = 20) {
  const index = game.index;
  while (game.phase === PHASE.PLAY && game.index === index) {
    const word = pickWord(game);
    if (!word) return false;
    wire(game, word);
  }
  return true;
}

/** Burn some fuse time before a delivery so the bonus looks like a real player's. */
function spendTime(game, seconds) {
  game.timeLeft = Math.max(1, game.timeLeft - seconds);
}

const REPAIR_PREFERENCE = ['solder', 'oil', 'scrap', 'wild', 'lamp', 'fuse'];
function pickRepair(game) {
  let slot = 0;
  let rank = Infinity;
  game.repairs.forEach((card, i) => {
    const r = REPAIR_PREFERENCE.indexOf(card.id);
    if (r < rank) { rank = r; slot = i; }
  });
  chooseRepair(game, slot);
}

/** Play telegrams until `stopIndex` is current (in PLAY), choosing repairs on the way. */
function playUntil(game, stopIndex) {
  const thinking = [22, 31, 26, 35, 29, 33];
  while (game.phase !== PHASE.END && !(game.phase === PHASE.PLAY && game.index === stopIndex)) {
    if (game.phase === PHASE.BENCH) { pickRepair(game); continue; }
    spendTime(game, thinking[game.index]);
    if (!playTelegram(game)) skipTelegram(game);
  }
}

export function stageShot(name, seed) {
  const game = createGame(seed);
  if (name === 'title') return game;
  startNight(game);
  if (name === 'play') {
    playUntil(game, 2);
    // A word wired, a word refused, and the next word on the tape showing what it will cost.
    const first = pickWord(game);
    if (first) wire(game, first);
    const telegram = currentTelegram(game);
    const wrong = telegram.censored ? [...WORD_LISTS[telegram.category]].find((w) => w.includes(telegram.censored) && w.length <= 7) : 'kettle';
    if (wrong) wire(game, wrong);
    const next = pickWord(game, { greedy: true });
    if (next) for (const ch of next) typeKey(game, ch);
    game.timeLeft = 23.4;
    return game;
  }
  if (name === 'bench') {
    playUntil(game, 3);
    // Finish telegram 4 so the workbench shows after it.
    spendTime(game, 30);
    playTelegram(game);
    return game;
  }
  playUntil(game, 99);
  return game;
}
