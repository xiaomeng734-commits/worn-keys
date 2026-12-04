// The workbench between telegrams: three repair cards, pick one. Each card names exactly what it
// changes in numbers, so the choice is a trade: fix the key you need now, or bank a wild key, a
// lamp or a longer fuse for later.

import { LETTERS, VOWELS, WILD, addCharges } from './keyboard.js';

/** English letters, most used first: the order the solder iron goes for. */
const NEED_ORDER = 'etaoinsrhldcumfpgwybvkxjqz'.split('');
const SCRAP_LETTERS = ['q', 'x', 'z', 'j'];
export const FUSE_BONUS = 15;

/** The key a re-solder should fix: the most useful cracked key, else the most useful weakest one. */
function solderTarget(keys) {
  const cracked = NEED_ORDER.find((letter) => keys[letter].charges <= 0);
  if (cracked) return cracked;
  let best = NEED_ORDER[0];
  for (const letter of NEED_ORDER.slice(0, 12)) if (keys[letter].charges < keys[best].charges) best = letter;
  return best;
}

/** Every repair that makes sense right now, as cards { id, title, detail, apply(game) }. */
function allRepairs(game) {
  const keys = game.keys;
  const target = solderTarget(keys);
  const scrap = SCRAP_LETTERS.filter((letter) => keys[letter].charges > 0);
  const scrapTotal = scrap.reduce((sum, letter) => sum + keys[letter].charges, 0);
  const cards = [
    {
      id: 'solder',
      icon: '🔧',
      title: `Re-solder ${target.toUpperCase()}`,
      detail: `${target.toUpperCase()} key ${Math.max(0, keys[target].charges)} → ${Math.min(9, Math.max(0, keys[target].charges) + 3)} charges`,
      apply: (g) => {
        g.keys[target].charges = Math.max(0, g.keys[target].charges);
        addCharges(g.keys, target, 3);
      },
    },
    {
      id: 'wild',
      icon: '★',
      title: 'Spare wild key',
      detail: `★ key +2 charges (stands for any letter)`,
      apply: (g) => addCharges(g.keys, WILD, 2),
    },
    {
      id: 'oil',
      icon: '🛢',
      title: 'Oil the vowels',
      detail: 'A E I O U each +1 charge',
      apply: (g) => VOWELS.forEach((v) => {
        g.keys[v].charges = Math.max(0, g.keys[v].charges);
        addCharges(g.keys, v, 1);
      }),
    },
    {
      id: 'fuse',
      icon: '⏱',
      title: 'Longer fuse',
      detail: `+${FUSE_BONUS} s on every telegram left`,
      apply: (g) => { g.fuseBonus += FUSE_BONUS; },
    },
  ];
  if (game.lamps < 3) {
    cards.push({ id: 'lamp', icon: '💡', title: 'Relight a lamp', detail: `Lamps ${game.lamps} → ${game.lamps + 1} (one more miss allowed)`, apply: (g) => { g.lamps += 1; } });
  }
  if (scrapTotal >= 3 && keys.e.charges < 9) {
    cards.push({
      id: 'scrap',
      icon: '♻',
      title: 'Strip rare keys for E',
      detail: `${scrap.map((l) => l.toUpperCase()).join(' ')} → 0 · E +${Math.min(scrapTotal, 9 - Math.max(0, keys.e.charges))}`,
      apply: (g) => {
        const total = scrap.reduce((sum, letter) => sum + g.keys[letter].charges, 0);
        scrap.forEach((letter) => { g.keys[letter].charges = 0; });
        g.keys.e.charges = Math.max(0, g.keys.e.charges);
        addCharges(g.keys, 'e', total);
      },
    });
  }
  return cards;
}

/** Three cards for the workbench: the re-solder always, plus two others picked by `random`. */
export function offerRepairs(game, random) {
  const cards = allRepairs(game);
  const offer = [cards[0]];
  const rest = cards.slice(1);
  while (offer.length < 3 && rest.length > 0) offer.push(rest.splice(Math.floor(random() * rest.length), 1)[0]);
  return offer;
}

/** Letters a player might not notice are nearly gone: shown under the workbench. */
export function weakKeysNote(keys) {
  const weak = LETTERS.filter((letter) => keys[letter].charges === 1).map((l) => l.toUpperCase());
  const dead = LETTERS.filter((letter) => keys[letter].charges <= 0).map((l) => l.toUpperCase());
  return { weak, dead };
}
