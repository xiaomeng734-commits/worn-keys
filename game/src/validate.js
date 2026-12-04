// Checks one typed word against the current telegram: right category, not sent before, fits the
// wire rule, and the worn keyboard can pay for every letter. Returns { ok, word, reason }, where
// reason is the plain sentence the telegraph tape prints on a rejected word.

import { WORD_LISTS } from './wordLists.js';
import { WILD, findShortfalls, isCracked } from './keyboard.js';

/** The singular forms a typed word could be: itself, minus -s, minus -es, -ies -> -y. */
function singularForms(word) {
  const forms = [word];
  if (word.endsWith('ies')) forms.push(word.slice(0, -3) + 'y');
  if (word.endsWith('es')) forms.push(word.slice(0, -2));
  if (word.endsWith('s')) forms.push(word.slice(0, -1));
  return forms;
}

export function isInCategory(word, category) {
  const list = WORD_LISTS[category];
  return singularForms(word).some((form) => list.has(form));
}

/** Words in the category (or their plural with s) that match a typed pattern with ★ wild letters. */
function resolveWild(typed, category, sent) {
  const pattern = new RegExp('^' + typed.replace(/\*/g, '[a-z]') + '$');
  for (const base of WORD_LISTS[category]) {
    for (const word of [base, base + 's']) {
      if (pattern.test(word) && !sent.has(base)) return word;
    }
  }
  return null;
}

/** The base (singular) form a word is stored under, so CAT and CATS count as the same word. */
export function baseForm(word, category) {
  return singularForms(word).find((form) => WORD_LISTS[category].has(form)) ?? word;
}

/**
 * Judge `typed` (lower-case letters and ★) for `telegram` given the `keys` and the Set `sent` of
 * base words already wired this night.
 */
export function checkWord(typed, telegram, keys, sent) {
  if (typed.length < 2) return { ok: false, reason: 'Too short to wire.' };
  const cracked = [...new Set(typed)].filter((ch) => isCracked(keys, ch));
  if (cracked.length > 0) return { ok: false, reason: `Key ${cracked[0].toUpperCase()} is cracked.` };
  const short = findShortfalls(keys, typed);
  if (short.length > 0) {
    const s = short[0];
    const name = s.letter === WILD ? '★' : s.letter.toUpperCase();
    return { ok: false, reason: `Needs ${s.need}× ${name} but the key has ${s.have} left.` };
  }
  if (telegram.censored && typed.includes(telegram.censored)) {
    return { ok: false, reason: `Censor! No ${telegram.censored.toUpperCase()} on this wire.` };
  }
  if (telegram.rule === 'long' && typed.length < 6) return { ok: false, reason: 'Long wire: 6+ letters only.' };
  if (telegram.rule === 'short' && typed.length > 4) return { ok: false, reason: 'Penny wire: 4 letters or fewer.' };

  let word = typed;
  if (typed.includes(WILD)) {
    word = resolveWild(typed, telegram.category, sent);
    if (!word) return { ok: false, reason: `No ${telegram.label.toLowerCase()} fits that ★ pattern.` };
    if (telegram.censored && word.includes(telegram.censored)) return { ok: false, reason: `★ became ${telegram.censored.toUpperCase()} — censored!` };
  } else if (!isInCategory(word, telegram.category)) {
    return { ok: false, reason: `"${word.toUpperCase()}" is not on the ${telegram.label} list.` };
  }
  const base = baseForm(word, telegram.category);
  if (sent.has(base)) return { ok: false, reason: `${base.toUpperCase()} was already wired tonight.` };
  return { ok: true, word, base };
}
