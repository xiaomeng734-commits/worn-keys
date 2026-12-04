// The workbench between telegrams: how the last telegram went, three repair cards to choose
// from (keys 1-3 or a click), what the next telegram asks for, and the keyboard as it stands.

import { PEOPLE, TELEGRAMS_PER_NIGHT } from '../telegrams.js';
import { weakKeysNote } from '../repairs.js';
import { keyboardHtml } from './keyboardView.js';
import { topbarHtml } from './playView.js';

export function benchHtml(game) {
  const last = game.results[game.results.length - 1];
  const next = game.night[game.index + 1];
  const person = PEOPLE[next.who];
  const { weak, dead } = weakKeysNote(game.keys);
  const cards = game.repairs.map((card, slot) => `<div class="repair" data-repair="${slot}">
      <span class="num">${slot + 1}</span><div class="icon">${card.icon}</div><h2>${card.title}</h2><p>${card.detail}</p></div>`).join('');
  const rule = next.rule !== 'none' ? ` <span class="warn">— ${next.ruleText}</span>` : '';
  return `${topbarHtml(game, `${game.index + 1} / ${TELEGRAMS_PER_NIGHT}`)}
    <div class="bench-head"><h1>WORKBENCH</h1><div class="banner ${last.delivered ? '' : 'bad'}">${game.lastMessage}</div></div>
    <div class="repairs">${cards}</div>
    <div class="next">NEXT: <b>${person.name}</b> wants <b>${next.want} ${next.label}</b> · fuse ${next.fuse + game.fuseBonus} s${rule}<br>
      Cracked: <b>${dead.join(' ') || 'none'}</b> &nbsp;·&nbsp; On their last charge: <b class="warn">${weak.join(' ') || 'none'}</b></div>
    ${keyboardHtml(game.keys, { controls: true, top: 470 })}
    <div class="hintbar"><span>Pick ONE repair:</span><span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> or click a card</span><span>Then the next telegram's fuse starts</span></div>`;
}
