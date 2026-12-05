// The end of the night: dawn or darkness, the rank stamp, the score and its numbers, the night's
// telegram sheet (every telegram and the words that went down the wire) and the keyboard's scars.

import { PEOPLE } from '../telegrams.js';
import { keyboardHtml } from './keyboardView.js';

export function endHtml(game) {
  const e = game.ending;
  const rows = game.night.map((telegram, i) => {
    const result = game.results.find((r) => r.index === i);
    const status = !result ? '<span class="st">·</span>' : result.delivered ? '<span class="st ok">✓</span>' : '<span class="st no">✗</span>';
    const words = result ? result.words.map((w) => w.toUpperCase()).join(' · ') || '—' : 'never reached';
    const code = telegram.code ? `<span class="codetag ${result?.decoded ? 'hit' : ''}">${telegram.code.toUpperCase()}${result?.decoded ? ' ✓' : ''}</span>` : '';
    return `<div class="sheetrow">${status}<span class="cat">${PEOPLE[telegram.who].name}: ${telegram.label}</span><span class="words">${words}</span>${code}</div>`;
  }).join('');
  const cracked = [...new Set(game.stats.cracked)].map((c) => c.toUpperCase()).join(' ');
  return `
    <div class="end-head"><h1>${e.dawn ? 'DAWN OVER GULLSTONE' : 'THE LIGHT WENT OUT'}</h1>
      <p>${e.dawn ? `${e.delivered} of 6 telegrams reached the mainland. The supply boat is coming.` : 'The last lamp died. The mainland heard only static.'}</p></div>
    <div class="rank"><div><b>${e.rank.letter}</b><span>${e.rank.title.toUpperCase()}</span></div></div>
    <div class="bigscore"><span>FINAL SCORE</span>${game.score.toLocaleString('en-US')}</div>
    <div class="stats">
      <div class="stat good"><b>${e.delivered}/6</b><span>TELEGRAMS</span></div>
      <div class="stat"><b>${game.stats.words}</b><span>WORDS WIRED</span></div>
      <div class="stat"><b>${game.stats.letters}</b><span>CHARGES SPENT</span></div>
      <div class="stat hot"><b>${new Set(game.stats.cracked).size}</b><span>KEYS CRACKED</span></div>
      <div class="stat"><b>${(game.stats.longest || '—').toUpperCase()}</b><span>LONGEST WORD</span></div>
      <div class="stat good"><b>×${Math.min(3, 1 + 0.5 * Math.max(0, game.bestStreak - 1))}</b><span>BEST STREAK (${game.bestStreak})</span></div>
      <div class="stat"><b>+${game.stats.timeBonus}</b><span>FUSE BONUS</span></div>
      <div class="stat good"><b>+${e.keyBonus}</b><span>${e.saved} KEYS SAVED</span></div>
      <div class="stat gold"><b>${game.stats.codes}/6</b><span>CODE WORDS DECODED</span></div>
    </div>
    <div class="sheet"><h3>THE NIGHT'S WIRE SHEET</h3>${rows}<div class="sheetrow"><span class="st no">⚡</span><span class="cat">Cracked keys</span><span>${cracked || 'none — perfect care'}</span></div></div>
    <div class="scars">THE KEYBOARD<br>AT DAWN<small>${e.saved} of 26 keys survived · ${e.chargesLeft} charges left</small></div>
    ${keyboardHtml(game.keys, { small: true, controls: false, top: 566 })}
    <div class="hintbar"><span class="go"><kbd>ENTER</kbd> PLAY A NEW NIGHT</span><span><kbd>M</kbd> sound on/off</span><span>Each night is a new set of telegrams and wire rules</span></div>`;
}
