// Draws the worn keyboard: each key shows its letter and a row of charge pips (green = left,
// red blinking = this word will spend it, hollow = already spent). Keys glow amber at 2 charges,
// red at their last charge, and crack at 0.

import { ROWS, WILD, chargesNeeded } from '../keyboard.js';

function pipsHtml(key, need) {
  const spendNow = Math.min(need, Math.max(0, key.charges));
  const keep = Math.max(0, key.charges - spendNow);
  const spent = Math.max(0, key.max - key.charges);
  return '<i class="pip"></i>'.repeat(keep) + '<i class="pip pending"></i>'.repeat(spendNow) + '<i class="pip spent"></i>'.repeat(spent);
}

function keyClass(key, need) {
  if (key.charges <= 0) return 'cracked';
  const parts = [];
  if (key.charges === 1) parts.push('last');
  else if (key.charges === 2) parts.push('low');
  if (need > key.charges) parts.push('over');
  else if (need > 0) parts.push('inword');
  return parts.join(' ');
}

function letterKey(keys, letter, need) {
  const key = keys[letter];
  return `<div class="key ${keyClass(key, need)}" data-key="${letter}">
    <span class="ch">${letter.toUpperCase()}</span><span class="pips">${pipsHtml(key, need)}</span></div>`;
}

function wildKey(keys, need) {
  const key = keys[WILD];
  const pips = '<i class="pip"></i>'.repeat(Math.max(0, key.charges - need)) + '<i class="pip pending"></i>'.repeat(Math.min(need, key.charges));
  return `<div class="key wild ${key.charges <= 0 ? 'empty' : ''} ${need > key.charges ? 'over' : ''}" data-key="${WILD}">
    <span class="tag">1</span><span class="ch">★</span><span class="pips">${pips || '<small>none</small>'}</span></div>`;
}

/** The whole board as HTML. options: typed (preview the cost), small (end screen), controls (Enter/⌫ keys). */
export function keyboardHtml(keys, { typed = '', small = false, controls = true, top = 500, center = 640 } = {}) {
  const need = chargesNeeded(typed);
  const rows = ROWS.map((row) => row.split('').map((letter) => letterKey(keys, letter, need[letter] ?? 0)));
  if (controls) {
    rows[1].push('<div class="key wide" data-key="Enter">SEND<br>ENTER ⏎</div>');
    rows[2].unshift(wildKey(keys, need[WILD] ?? 0));
    rows[2].push('<div class="key wide" data-key="Backspace">ERASE<br>⌫</div>');
  }
  return `<div class="board ${small ? 'small' : ''}" style="top:${top}px;left:${center}px">${rows.map((r) => `<div class="krow">${r.join('')}</div>`).join('')}</div>`;
}
