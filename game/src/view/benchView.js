// The workbench between telegrams: how the last telegram went, three big repair cards to choose
// from (keys 1-3 or a click), a preview card of the next telegram (who, what, its code word and
// wire rule), and the keyboard's wear as it stands, small, in the corner.

import { PEOPLE, TELEGRAMS_PER_NIGHT } from '../telegrams.js';
import { weakKeysNote } from '../repairs.js';
import { keyboardHtml } from './keyboardView.js';
import { topbarHtml } from './playView.js';
import { portraitSvg } from './portraits.js';

/** The next telegram as a small paper card: sender, request, code word tiles and its wire rule. */
function nextCardHtml(game, next) {
  const person = PEOPLE[next.who];
  const tiles = next.code
    ? `<div class="nextcode">${next.code.toUpperCase().split('').map((c) => `<i>${c}</i>`).join('')}<span>HIDDEN CODE WORD</span></div>`
    : '';
  const rule = next.rule !== 'none' ? `<div class="nextrule">${next.ruleText}</div>` : '';
  return `<div class="nextcard">
    <h3>NEXT TELEGRAM · ${game.index + 2} / ${TELEGRAMS_PER_NIGHT}</h3>
    <div class="who">${portraitSvg(person, 64)}<div><b>${person.name}</b><span>wants <strong>${next.want} ${next.label}</strong> · fuse ${next.fuse + game.fuseBonus} s</span></div></div>
    ${tiles}${rule}
  </div>`;
}

export function benchHtml(game) {
  const last = game.results[game.results.length - 1];
  const next = game.night[game.index + 1];
  const { weak, dead } = weakKeysNote(game.keys);
  const cards = game.repairs.map((card, slot) => `<div class="repair" data-repair="${slot}">
      <span class="num">${slot + 1}</span><div class="icon">${card.icon}</div><h2>${card.title}</h2><p>${card.detail}</p></div>`).join('');
  return `${topbarHtml(game, `${game.index + 1} / ${TELEGRAMS_PER_NIGHT}`)}
    <div class="bench-head"><h1>WORKBENCH</h1><div class="banner ${last.delivered ? '' : 'bad'}">${game.lastMessage}</div></div>
    <div class="pickline">PICK ONE REPAIR — THE OTHER TWO ARE LOST</div>
    <div class="repairs">${cards}</div>
    ${nextCardHtml(game, next)}
    <div class="wear">KEYBOARD WEAR · cracked <b>${dead.join(' ') || 'none'}</b> · last charge <b class="warn">${weak.join(' ') || 'none'}</b></div>
    ${keyboardHtml(game.keys, { small: true, controls: false, top: 556, center: 912 })}
    <div class="hintbar"><span>Pick ONE repair:</span><span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> or click a card</span><span>Then the next telegram's fuse starts</span></div>`;
}
