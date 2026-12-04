// The worn keyboard: every letter key holds a number of charges. Sending a word spends one charge
// per letter on its key; a key at 0 charges is cracked and cannot be typed again. The wild key ★
// stands for any letter and has charges of its own. Pure data, no DOM.

export const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
export const VOWELS = ['a', 'e', 'i', 'o', 'u'];
export const WILD = '*';
export const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** Starting charges: vowels a little tougher, the rare letters a little weaker. */
export const START_CHARGES = { vowel: 6, common: 4, rare: 3 };
const RARE = new Set(['j', 'q', 'x', 'z', 'v', 'k']);
export const MAX_CHARGES = 9;

/** A fresh keyboard: letter -> { charges, max, used }. */
export function createKeyboard() {
  const keys = {};
  for (const letter of LETTERS) {
    const charges = VOWELS.includes(letter) ? START_CHARGES.vowel : RARE.has(letter) ? START_CHARGES.rare : START_CHARGES.common;
    keys[letter] = { charges, max: charges, used: 0 };
  }
  keys[WILD] = { charges: 0, max: 0, used: 0 };
  return keys;
}

/** How many charges a typed word needs on each key, e.g. banana -> { b:1, a:3, n:2 }. */
export function chargesNeeded(typed) {
  const need = {};
  for (const ch of typed) need[ch] = (need[ch] ?? 0) + 1;
  return need;
}

/** The keys a typed word would overdraw: [{ letter, need, have }]. Empty when the board can pay. */
export function findShortfalls(keys, typed) {
  const short = [];
  for (const [letter, need] of Object.entries(chargesNeeded(typed))) {
    const have = keys[letter]?.charges ?? 0;
    if (need > have) short.push({ letter, need, have });
  }
  return short;
}

/** Spend one charge per typed character; returns the letters whose key cracked on this word. */
export function spendCharges(keys, typed) {
  const cracked = [];
  for (const ch of typed) {
    const key = keys[ch];
    key.charges -= 1;
    key.used += 1;
    if (key.charges === 0 && ch !== WILD) cracked.push(ch);
  }
  return [...new Set(cracked)];
}

/** Add charges to one key (repairs), never above MAX_CHARGES. */
export function addCharges(keys, letter, amount) {
  const key = keys[letter];
  key.charges = Math.min(MAX_CHARGES, key.charges + amount);
  key.max = Math.max(key.max, key.charges);
}

export function isCracked(keys, letter) {
  return letter !== WILD && keys[letter].charges <= 0;
}

/** Letters whose keys are cracked, in alphabet order. */
export function crackedLetters(keys) {
  return LETTERS.filter((letter) => keys[letter].charges <= 0);
}

/** Letters still alive with only one charge left: the ones the HUD warns about. */
export function lastChargeLetters(keys) {
  return LETTERS.filter((letter) => keys[letter].charges === 1);
}

/** Total letter charges left on the board (wild key not counted). */
export function chargesLeft(keys) {
  return LETTERS.reduce((sum, letter) => sum + Math.max(0, keys[letter].charges), 0);
}
