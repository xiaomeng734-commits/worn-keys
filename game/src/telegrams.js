// The night's script: who on Gullstone Island needs a telegram wired, what category of words
// they ask for, how many, and the wire rule (if any) that bends the request. buildNight picks
// six telegrams from the pool with the seeded random, the later ones harder.

import { CATEGORY_LABELS } from './wordLists.js';
import { pickCodeWord } from './codeWords.js';

/** The islanders: name, role, portrait colours (portraits.js draws them). */
export const PEOPLE = {
  wren: { name: 'Wren', role: 'Cook at the Anchor Inn', skin: '#e8b48f', hair: '#7a3b1e', coat: '#c8553d' },
  odile: { name: 'Odile', role: 'Harbourmaster', skin: '#c98d6a', hair: '#2b2b33', coat: '#2f6690' },
  isak: { name: 'Dr Isak', role: 'Island doctor', skin: '#f0c9a8', hair: '#b9b9b9', coat: '#e8e8e8' },
  brannock: { name: 'Capt. Brannock', role: 'Skipper of the trawler Gannet', skin: '#d9a07c', hair: '#d8d0c0', coat: '#1d3557' },
  moss: { name: 'Moss', role: 'Sheep farmer', skin: '#b5835a', hair: '#4a3222', coat: '#6a994e' },
  juniper: { name: 'Juniper', role: 'Boat painter', skin: '#f2c6a0', hair: '#e07a1f', coat: '#9b5de5' },
  fenna: { name: 'Old Fenna', role: 'Weather-watcher', skin: '#e3b895', hair: '#f4f4f4', coat: '#4d908e' },
  tamsin: { name: 'Tamsin', role: 'Leads the dawn band', skin: '#8d5a3b', hair: '#1b1b1b', coat: '#f4a261' },
  pell: { name: 'Mayor Pell', role: 'Mayor of Gullstone', skin: '#efc3a4', hair: '#5c4033', coat: '#6d597a' },
};

/** Every telegram the night can hold: who sends it, the category, and their radio line. */
const POOL = [
  { who: 'wren', category: 'FRUIT', line: 'The supply boat sails at dawn. Wire them every fruit you can think of!' },
  { who: 'wren', category: 'VEGETABLE', line: 'Storm took my garden. I need vegetables on that boat.' },
  { who: 'wren', category: 'KITCHEN', line: 'The inn flooded — order me new kitchen things, quick.' },
  { who: 'odile', category: 'TOOL', line: 'The jetty is splitting. Wire the mainland for tools!' },
  { who: 'odile', category: 'SEA', line: 'Tell the coastguard what is out there — harbour words, anything.' },
  { who: 'isak', category: 'BODY', line: 'Three fishermen hurt. Tell the hospital which body parts.' },
  { who: 'brannock', category: 'SEA', line: 'Gannet is drifting. Send sea words so they can find us.' },
  { who: 'moss', category: 'ANIMAL', line: 'The barn roof blew off. List the animals that got loose!' },
  { who: 'juniper', category: 'COLOR', line: 'Every hull needs repainting by spring. Order colours.' },
  { who: 'juniper', category: 'CLOTHING', line: 'Lost my whole wardrobe to the wave. Clothes, please!' },
  { who: 'fenna', category: 'WEATHER', line: 'The mainland wants a forecast. Wire them weather words.' },
  { who: 'tamsin', category: 'INSTRUMENT', line: 'Dawn festival is still on. Order the band instruments.' },
  { who: 'pell', category: 'JOB', line: 'We need hands to rebuild. Wire the jobs we are hiring.' },
  { who: 'pell', category: 'FURNITURE', line: 'The town hall is a shelter tonight. Send furniture.' },
  { who: 'fenna', category: 'PLANT', line: 'Seeds for the cliff garden — wire plants and trees.' },
];

/** Wire rules that bend a request. Each has a short tag the HUD shows and a plain sentence. */
export const RULES = {
  none: { tag: '', text: '' },
  censor: { tag: 'CENSORED', text: 'The wire censor blocks the letter {L} for this telegram.' },
  long: { tag: 'LONG WIRE', text: 'Only words of 6+ letters get through — and they score double.' },
  short: { tag: 'PENNY WIRE', text: 'Cheap rate: words of 4 letters or fewer only, +20 each.' },
};

const CENSOR_LETTERS = ['e', 'a', 's', 'r', 't', 'o'];
export const TELEGRAMS_PER_NIGHT = 6;
/** Words wanted and seconds on the fuse, telegram by telegram. */
const WANT = [2, 2, 3, 3, 3, 3];
const FUSE = [60, 60, 55, 55, 50, 55];
/** Which telegram gets which kind of wire rule (shuffled between the middle slots). */
const RULE_SLOTS = ['none', 'none', 'censor', 'none', 'long', 'short'];

/** Six telegrams for one night, chosen and ordered by `random` (a seeded () => [0,1)). */
export function buildNight(random) {
  const pool = [...POOL];
  const chosen = [];
  const usedCategories = new Set();
  while (chosen.length < TELEGRAMS_PER_NIGHT && pool.length > 0) {
    const index = Math.floor(random() * pool.length);
    const pick = pool.splice(index, 1)[0];
    if (usedCategories.has(pick.category)) continue;
    usedCategories.add(pick.category);
    chosen.push(pick);
  }
  return chosen.map((pick, slot) => {
    const rule = RULE_SLOTS[slot];
    const censored = rule === 'censor' ? CENSOR_LETTERS[Math.floor(random() * CENSOR_LETTERS.length)] : null;
    const want = WANT[slot];
    return {
      ...pick,
      label: CATEGORY_LABELS[pick.category],
      want,
      fuse: FUSE[slot],
      rule,
      censored,
      code: pickCodeWord(pick.category, want, rule, censored, random),
      ruleText: RULES[rule].text.replace('{L}', (censored ?? '').toUpperCase()),
    };
  });
}
