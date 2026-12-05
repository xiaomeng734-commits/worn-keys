// Code words: every telegram hides a short code word (S·O·S, F·O·G, G·O…). If the FIRST LETTERS
// of the words you wire spell it in order, the mainland decodes it for a bonus. It turns a
// category list into an acrostic puzzle, and it makes you spend the code's keys on purpose.

import { WORD_LISTS } from './wordLists.js';

/** Storm-and-harbour flavoured code words, by length (the number of words a telegram wants). */
const CODES = {
  2: ['GO', 'ON', 'UP', 'AT', 'IN', 'BE', 'WE', 'SO', 'NO', 'US', 'TO', 'AS', 'IF', 'OR', 'BY', 'MY', 'AM', 'HE', 'ME', 'OK'],
  3: ['SOS', 'SEA', 'FOG', 'OAR', 'ICE', 'BAY', 'MAP', 'ARK', 'CAT', 'OWL', 'SUN', 'AID', 'RED', 'NET', 'TUG', 'BOW', 'CUP', 'HAT',
    'POT', 'RAY', 'ELM', 'DEW', 'COD', 'EEL', 'ROW', 'MOP', 'HUT', 'TEA', 'PIE', 'JAM', 'BUN', 'FIG', 'OAK', 'PEA', 'LOG', 'HAM',
    'BAT', 'BED', 'BEE', 'BIG', 'BOX', 'BUS', 'CAN', 'CAP', 'CAR', 'COW', 'CRY', 'DAY', 'DIG', 'DOG', 'DRY', 'EAR', 'EGG', 'END',
    'EYE', 'FAN', 'FAR', 'FEW', 'FIN', 'FIX', 'FLY', 'FOX', 'FUN', 'GAP', 'GAS', 'GEM', 'GUM', 'HEN', 'HIP', 'HOT', 'ICY', 'INK',
    'JAR', 'JET', 'JOB', 'JOY', 'KEY', 'KID', 'KIT', 'LAP', 'LEG', 'LID', 'LIP', 'LOT', 'LOW', 'MAN', 'MAT', 'MIX', 'MUD', 'MUG',
    'NAP', 'NUT', 'ODD', 'OIL', 'OLD', 'ONE', 'ORE', 'PAN', 'PAW', 'PEN', 'PET', 'PIG', 'PIN', 'PIT', 'RAG', 'RAM', 'RAT', 'RIB',
    'RIM', 'ROD', 'RUG', 'RUN', 'SAD', 'SAW', 'SET', 'SHY', 'SIP', 'SIT', 'SKY', 'SPY', 'TAB', 'TAN', 'TAP', 'TAR', 'TEN', 'TIN',
    'TIP', 'TOE', 'TON', 'TOP', 'TOY', 'TRY', 'URN', 'VAN', 'WAX', 'WEB', 'WET', 'WIG', 'WIN', 'YAK', 'YAM', 'ZIP'],
};
/** Each code letter must start at least this many listed words that fit the telegram's rule. */
const MIN_WORDS_PER_LETTER = 2;

export const CODE_WORD_COUNT = CODES[2].length + CODES[3].length;
export const CODE_LETTER_BONUS = 30;
export const CODE_COMPLETE_BONUS = 150;

/** How many words of `category` start with `letter` and also pass the telegram's wire rule. */
function wordsStartingWith(category, letter, rule, censored) {
  let n = 0;
  for (const word of WORD_LISTS[category]) {
    if (word[0] !== letter) continue;
    if (censored && word.includes(censored)) continue;
    if (rule === 'long' && word.length < 6) continue;
    if (rule === 'short' && word.length > 4) continue;
    n += 1;
  }
  return n;
}

/**
 * A code word for one telegram: same length as the words it wants, and every letter must start
 * enough listed words that fit the rule, so the code is solvable. Null if none fits.
 */
export function pickCodeWord(category, want, rule, censored, random) {
  const fits = (code, least) => {
    const letters = code.toLowerCase().split('');
    if (code.length !== want || (censored && letters.includes(censored))) return false;
    return letters.every((letter) => {
      const repeats = letters.filter((l) => l === letter).length;
      return wordsStartingWith(category, letter, rule, censored) >= Math.max(least, repeats);
    });
  };
  // Roomy codes first (every letter has spare words); then any code the list can still solve.
  for (const least of [MIN_WORDS_PER_LETTER, 1]) {
    const options = (CODES[want] ?? []).filter((code) => fits(code, least));
    if (options.length > 0) return options[Math.floor(random() * options.length)].toLowerCase();
  }
  return null;
}

/** Does the word wired into slot `slot` match the code's letter there? */
export function matchesCodeLetter(code, slot, word) {
  return Boolean(code) && word[0] === code[slot];
}
