// The game's rules as one state object and the moves on it: start the night, type, erase, send a
// word, let the fuse burn, skip, pick a repair, reach dawn. No DOM here: the view reads the state,
// and shots.js drives the same moves to stage its screenshots.

import { createRandom } from './random.js';
import { createKeyboard, spendCharges, crackedLetters, chargesLeft, isCracked, LETTERS, WILD } from './keyboard.js';
import { buildNight, TELEGRAMS_PER_NIGHT } from './telegrams.js';
import { checkWord } from './validate.js';
import { scoreWord, SECOND_BONUS, SAVED_KEY_BONUS, LAMP_BONUS, rankFor } from './scoring.js';
import { offerRepairs } from './repairs.js';
import { matchesCodeLetter, CODE_COMPLETE_BONUS } from './codeWords.js';

export const PHASE = { TITLE: 'title', PLAY: 'play', BENCH: 'bench', END: 'end' };
export const MAX_TYPED = 12;
export const START_LAMPS = 3;

export function createGame(seed) {
  const random = createRandom(seed);
  return {
    seed,
    random,
    phase: PHASE.TITLE,
    night: buildNight(random),
    index: 0,
    keys: createKeyboard(),
    lamps: START_LAMPS,
    score: 0,
    streak: 0,
    bestStreak: 0,
    sent: new Set(),
    typed: '',
    wired: [],
    timeLeft: 0,
    fuseBonus: 0,
    repairs: [],
    results: [],
    log: [],
    flash: null,
    stats: { words: 0, letters: 0, rejected: 0, cracked: [], longest: '', timeBonus: 0, lastTaps: 0, codes: 0 },
    ending: null,
  };
}

export function currentTelegram(game) {
  return game.night[game.index];
}

/** Begin telegram number game.index: fresh tape, full fuse. */
function openTelegram(game) {
  game.phase = PHASE.PLAY;
  game.typed = '';
  game.wired = [];
  game.timeLeft = currentTelegram(game).fuse + game.fuseBonus;
  game.flash = null;
}

export function startNight(game) {
  openTelegram(game);
}

/** A short message the view shows once (kind: good | bad | info). */
function setFlash(game, kind, text, extra = {}) {
  game.flash = { kind, text, id: (game.flash?.id ?? 0) + 1, ...extra };
}

/** Type one letter (or ★). Cracked keys refuse at once, so the player feels the broken key. */
export function typeKey(game, ch) {
  if (game.phase !== PHASE.PLAY) return false;
  if (game.typed.length >= MAX_TYPED) return false;
  if (ch !== WILD && isCracked(game.keys, ch)) {
    setFlash(game, 'bad', `${ch.toUpperCase()} is cracked — that key is gone for good.`, { key: ch });
    return false;
  }
  if (ch === WILD && game.keys[WILD].charges <= 0) {
    setFlash(game, 'bad', 'No ★ wild charges. Pick a spare wild key at the workbench.', { key: ch });
    return false;
  }
  game.typed += ch;
  return true;
}

export function eraseKey(game) {
  if (game.phase !== PHASE.PLAY || game.typed.length === 0) return false;
  game.typed = game.typed.slice(0, -1);
  return true;
}

/** Send the typed word down the wire: spend charges and score it, or reject it with a reason. */
export function sendWord(game) {
  if (game.phase !== PHASE.PLAY || game.typed.length === 0) return null;
  const telegram = currentTelegram(game);
  const typed = game.typed;
  const verdict = checkWord(typed, telegram, game.keys, game.sent);
  if (!verdict.ok) {
    game.streak = 0;
    game.stats.rejected += 1;
    game.log.push({ telegram: game.index, word: typed, ok: false, reason: verdict.reason });
    setFlash(game, 'bad', verdict.reason);
    game.typed = '';
    return { ok: false, reason: verdict.reason };
  }
  const cracked = spendCharges(game.keys, typed);
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const codeHit = matchesCodeLetter(telegram.code, game.wired.length, verdict.word);
  const points = scoreWord(verdict.word, telegram, game.streak, cracked.length, codeHit);
  game.score += points.total;
  game.sent.add(verdict.base);
  game.wired.push({ word: verdict.word, typed, points: points.total, codeHit });
  game.stats.words += 1;
  game.stats.letters += typed.length;
  game.stats.lastTaps += cracked.length;
  game.stats.cracked.push(...cracked);
  if (verdict.word.length > game.stats.longest.length) game.stats.longest = verdict.word;
  game.log.push({ telegram: game.index, word: verdict.word, ok: true, points: points.total, parts: points.parts, cracked });
  const crackNote = cracked.length ? ` · ${cracked.map((c) => c.toUpperCase()).join(' ')} cracked!` : '';
  setFlash(game, 'good', `+${points.total}  ${verdict.word.toUpperCase()} wired${crackNote}`, { parts: points.parts, cracked });
  game.typed = '';
  if (game.wired.length >= telegram.want) deliverTelegram(game);
  return { ok: true, word: verdict.word, points: points.total, cracked };
}

/** The telegram is complete: pay the fuse bonus, then the workbench or dawn. */
function deliverTelegram(game) {
  const bonus = Math.ceil(game.timeLeft) * SECOND_BONUS;
  const telegram = currentTelegram(game);
  const decoded = Boolean(telegram.code) && game.wired.every((w) => w.codeHit);
  const codeBonus = decoded ? CODE_COMPLETE_BONUS : 0;
  game.score += bonus + codeBonus;
  game.stats.timeBonus += bonus;
  if (decoded) game.stats.codes += 1;
  game.results.push({ index: game.index, delivered: true, bonus, decoded, words: game.wired.map((w) => w.word) });
  const codeNote = decoded ? ` · CODE ${telegram.code.toUpperCase()} DECODED +${codeBonus}` : '';
  afterTelegram(game, `Telegram delivered! Fuse bonus +${bonus}${codeNote}`);
}

/** The fuse burned out or the player skipped: one lamp goes dark. */
function failTelegram(game, why) {
  game.lamps -= 1;
  game.streak = 0;
  game.results.push({ index: game.index, delivered: false, bonus: 0, words: game.wired.map((w) => w.word), why });
  afterTelegram(game, `${why} A lamp goes dark.`);
}

function afterTelegram(game, message) {
  game.typed = '';
  game.lastMessage = message;
  if (game.lamps <= 0 || game.index >= TELEGRAMS_PER_NIGHT - 1) {
    finishNight(game);
    return;
  }
  game.phase = PHASE.BENCH;
  game.repairs = offerRepairs(game, game.random);
}

export function skipTelegram(game) {
  if (game.phase !== PHASE.PLAY) return;
  failTelegram(game, 'Telegram abandoned.');
}

/** Burn the fuse by dt seconds; a fuse at 0 fails the telegram. */
export function tickFuse(game, dt) {
  if (game.phase !== PHASE.PLAY) return;
  game.timeLeft = Math.max(0, game.timeLeft - dt);
  if (game.timeLeft <= 0) failTelegram(game, 'The fuse burned out.');
}

export function chooseRepair(game, slot) {
  if (game.phase !== PHASE.BENCH) return;
  const card = game.repairs[slot];
  if (!card) return;
  card.apply(game);
  game.chosenRepairs = [...(game.chosenRepairs ?? []), card.title];
  game.index += 1;
  openTelegram(game);
}

/** Dawn (or darkness): final bonuses, rank and the numbers the end screen shows. */
function finishNight(game) {
  const delivered = game.results.filter((r) => r.delivered).length;
  const saved = LETTERS.length - crackedLetters(game.keys).length;
  const keyBonus = game.lamps > 0 ? saved * SAVED_KEY_BONUS : 0;
  const lampBonus = game.lamps > 0 ? game.lamps * LAMP_BONUS : 0;
  game.score += keyBonus + lampBonus;
  game.phase = PHASE.END;
  game.ending = {
    dawn: game.lamps > 0,
    delivered,
    saved,
    keyBonus,
    lampBonus,
    chargesLeft: chargesLeft(game.keys),
    rank: rankFor(game.score, delivered),
  };
}
