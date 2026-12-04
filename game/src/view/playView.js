// The play screen: the islander's telegram (who, what, how many, the wire rule), the tape with
// the word being typed and exactly what it will cost each key, the fuse, the wire log of every
// word sent or rejected, and the worn keyboard below.

import { PEOPLE, TELEGRAMS_PER_NIGHT } from '../telegrams.js';
import { chargesNeeded, WILD } from '../keyboard.js';
import { streakMultiplier } from '../scoring.js';
import { currentTelegram } from '../game.js';
import { portraitSvg } from './portraits.js';
import { keyboardHtml } from './keyboardView.js';

export function topbarHtml(game, title) {
  const lamps = [0, 1, 2].map((i) => `<div class="lamp ${i < game.lamps ? '' : 'out'}"></div>`).join('');
  return `<div class="topbar">
    <div class="logo">WORN KEYS<small>GULLSTONE TELEGRAPH</small></div>
    <div class="chip"><b>${title}</b><span>TELEGRAM</span></div>
    <div class="spacer"></div>
    <div class="chip"><div class="lamps">${lamps}</div><span>LAMPS</span></div>
    <div class="chip streak"><b>×${streakMultiplier(Math.max(1, game.streak + 1))}</b><span>NEXT WORD</span></div>
    <div class="chip score"><b>${game.score.toLocaleString('en-US')}</b><span>SCORE</span></div>
  </div>`;
}

function requestHtml(game, telegram) {
  const person = PEOPLE[telegram.who];
  const slots = [];
  for (let i = 0; i < telegram.want; i += 1) {
    const w = game.wired[i];
    slots.push(w ? `<div class="slot done">✓ ${w.word.toUpperCase()}</div>` : `<div class="slot">${i + 1}</div>`);
  }
  const stamp = telegram.rule !== 'none'
    ? `<div class="stamp">${telegram.rule === 'censor' ? `CENSORED: NO ${telegram.censored.toUpperCase()}` : telegram.rule === 'long' ? 'LONG WIRE · 6+ LETTERS · ×2' : 'PENNY WIRE · ≤4 LETTERS'}<small>${telegram.ruleText}</small></div>`
    : '';
  return `<div class="request">
    <div class="who">${portraitSvg(person)}<div><b>${person.name}</b><span>${person.role}</span></div></div>
    <div class="quote">“${telegram.line}”</div>
    <div class="wants">WIRE ${telegram.want} WORDS FOR<big>${telegram.label}</big></div>
    <div class="slots">${slots.join('')}</div>
    ${stamp}
  </div>`;
}

function costHtml(game) {
  const need = chargesNeeded(game.typed);
  const letters = Object.keys(need);
  if (letters.length === 0) return '<div class="cost"><span class="lbl">THIS WORD WILL SPEND</span>Type a word — its cost on each key shows here before you send.</div>';
  const chips = letters.map((letter) => {
    const have = Math.max(0, game.keys[letter].charges);
    const n = need[letter];
    const name = letter === WILD ? '★' : letter.toUpperCase();
    const cls = n > have ? 'over' : have - n === 0 ? 'warn' : '';
    const after = n > have ? `needs ${n}, has ${have}!` : have - n === 0 ? `${have}→0 CRACKS` : `${have}→${have - n}`;
    return `<span class="costchip ${cls}">${name}×${n} <small>${after}</small></span>`;
  });
  return `<div class="cost"><span class="lbl">THIS WORD WILL SPEND</span>${chips.join('')}</div>`;
}

function tapeHtml(game, telegram) {
  const need = {};
  const tiles = game.typed.split('').map((ch) => {
    need[ch] = (need[ch] ?? 0) + 1;
    const over = need[ch] > Math.max(0, game.keys[ch].charges);
    return `<div class="tile ${ch === WILD ? 'wild' : ''} ${over ? 'over' : ''}"><b>${ch === WILD ? '★' : ch.toUpperCase()}</b><small>−1</small></div>`;
  }).join('');
  const total = telegram.fuse + game.fuseBonus;
  const pct = Math.max(0, Math.min(100, (game.timeLeft / total) * 100));
  const flash = game.flash
    ? `<div class="flash ${game.flash.kind}" data-id="${game.flash.id}">${game.flash.text}${game.flash.parts ? `<small>${game.flash.parts.join(' · ')}</small>` : ''}</div>`
    : '';
  return `<div class="tape">
    <h3>FUSE — TELEGRAM FAILS AT 0</h3>
    <div class="fuse"><i id="fusebar" style="width:${pct}%"></i><em id="fusetext">${Math.ceil(game.timeLeft)} s</em></div>
    <div class="paper">${tiles || '<span class="empty-hint">type a word…</span>'}<div class="caret"></div></div>
    ${costHtml(game)}
    ${flash}
  </div>`;
}

function logHtml(game) {
  const rows = game.log.slice(-8).reverse().map((entry) => entry.ok
    ? `<div class="logrow ok"><span>✓ ${entry.word.toUpperCase()}</span><b>+${entry.points}</b></div>`
    : `<div class="logrow no"><span>✗ ${entry.word.toUpperCase().replace(/\*/g, '★')}<span class="why">${entry.reason}</span></span></div>`);
  return `<div class="log"><h3>WIRE LOG</h3>${rows.join('') || '<div class="logrow">Nothing sent yet.</div>'}</div>`;
}

export function playHtml(game) {
  const telegram = currentTelegram(game);
  return `${topbarHtml(game, `${game.index + 1} / ${TELEGRAMS_PER_NIGHT}`)}
    ${requestHtml(game, telegram)}
    ${tapeHtml(game, telegram)}
    ${logHtml(game)}
    ${keyboardHtml(game.keys, { typed: game.typed, top: 504 })}
    <div class="hintbar"><span><kbd>A–Z</kbd> type</span><span><kbd>ENTER</kbd> send word</span><span><kbd>⌫</kbd> erase</span><span><kbd>1</kbd> ★ wild letter</span><span><kbd>ESC</kbd>×2 abandon (−1 lamp)</span><span>Each SENT letter costs its key 1 charge</span></div>`;
}
