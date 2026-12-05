// Points for the night. A wired word scores 10 a letter, times the streak multiplier (words in a
// row with no rejection), doubled on a long wire; a key used to its last charge adds a LAST TAP
// bonus. Finishing a telegram pays the seconds left on its fuse; dawn pays for every key saved.

import { CODE_LETTER_BONUS } from './codeWords.js';

export const POINTS_PER_LETTER = 10;
export const LAST_TAP_BONUS = 25;
export const SECOND_BONUS = 3;
export const SAVED_KEY_BONUS = 15;
export const LAMP_BONUS = 100;

/** Streak 1 -> x1, 2 -> x1.5, 3 -> x2 ... capped at x3. */
export function streakMultiplier(streak) {
  return Math.min(3, 1 + 0.5 * Math.max(0, streak - 1));
}

/** Score one accepted word: { total, parts } where parts are the lines the pop-up shows. */
export function scoreWord(word, telegram, streak, crackedCount, codeHit = false) {
  const base = word.length * POINTS_PER_LETTER;
  const ruleMult = telegram.rule === 'long' ? 2 : 1;
  const mult = streakMultiplier(streak);
  const lastTap = crackedCount * LAST_TAP_BONUS;
  const penny = telegram.rule === 'short' ? 20 : 0;
  const code = codeHit ? CODE_LETTER_BONUS : 0;
  const total = Math.round(base * ruleMult * mult) + lastTap + penny + code;
  const parts = [`${word.length} letters × ${POINTS_PER_LETTER}`];
  if (ruleMult > 1) parts.push('long wire ×2');
  if (penny) parts.push('penny wire +20');
  if (code) parts.push(`code letter ${word[0].toUpperCase()} +${code}`);
  if (mult > 1) parts.push(`streak ×${mult}`);
  if (lastTap > 0) parts.push(`last tap +${lastTap}`);
  return { total, parts };
}

/** The rank stamp at dawn. */
export function rankFor(score, delivered) {
  if (delivered >= 6 && score >= 4000) return { letter: 'S', title: 'Lighthouse Legend' };
  if (delivered >= 6 && score >= 3000) return { letter: 'A', title: 'Master Telegrapher' };
  if (delivered >= 5) return { letter: 'B', title: 'Steady Hand' };
  if (delivered >= 3) return { letter: 'C', title: 'Storm Survivor' };
  return { letter: 'D', title: 'Lost in the Static' };
}
