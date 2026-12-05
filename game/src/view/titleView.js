// The title and how-to-play screen: the goal, the controls and the twist (keys that wear out),
// with a worked example of what one word costs, so the rules are on screen before the first key.

import { countAllWords, CATEGORY_LABELS } from '../wordLists.js';
import { TELEGRAMS_PER_NIGHT } from '../telegrams.js';
import { CODE_WORD_COUNT } from '../codeWords.js';

function miniKey(letter, charges, max, extra = '') {
  const pips = '<i class="pip"></i>'.repeat(charges) + '<i class="pip spent"></i>'.repeat(max - charges);
  return `<div class="key mini ${extra}"><span class="ch">${letter}</span><span class="pips">${pips}</span></div>`;
}

export function titleHtml() {
  const words = countAllWords().toLocaleString('en-US');
  const cats = Object.keys(CATEGORY_LABELS).length;
  const logo = [['W', 6, 6, ''], ['O', 4, 6, ''], ['R', 2, 4, 'low'], ['N', 1, 4, 'last'], [' '], ['K', 3, 3, ''], ['E', 0, 6, 'cracked'], ['Y', 2, 4, 'low'], ['S', 4, 4, '']]
    .map(([ch, c, m, cls]) => (ch === ' ' ? '<div class="gap"></div>' : miniKey(ch, c, m, `logo ${cls}`))).join('');
  return `
  <div class="title-hero">
    <h1 aria-label="Worn Keys">${logo}</h1>
    <p>A storm night. One old telegraph. Every letter you send wears its key out.</p>
    <div class="scale">${TELEGRAMS_PER_NIGHT} TELEGRAMS A NIGHT · ${cats} CATEGORIES · ${words} WORDS · ${CODE_WORD_COUNT} CODE WORDS · 26 KEYS THAT BREAK</div>
  </div>
  <svg class="lighthouse" width="250" height="220" viewBox="0 0 250 220" aria-hidden="true">
    <path d="M150 62 L250 20 L250 110 Z" fill="#ffd98a" opacity=".28"/>
    <path d="M110 62 L0 30 L0 100 Z" fill="#ffd98a" opacity=".16"/>
    <path d="M60 220 Q130 186 200 220 Z" fill="#0b1426"/>
    <path d="M112 84 L148 84 L158 206 L102 206 Z" fill="#f6ecd6" stroke="#1f1a14" stroke-width="3"/>
    <path d="M107 128 L153 128 L155 152 L105 152 Z" fill="#c8553d"/>
    <path d="M103 176 L157 176 L158 198 L102 198 Z" fill="#c8553d"/>
    <rect x="114" y="54" width="32" height="30" fill="#ffe7a3" stroke="#1f1a14" stroke-width="3"/>
    <path d="M108 54 L130 34 L152 54 Z" fill="#1d3557" stroke="#1f1a14" stroke-width="3"/>
    <rect x="104" y="82" width="52" height="6" fill="#1f1a14"/>
    <circle cx="130" cy="68" r="9" fill="#fff6c8"/>
  </svg>
  <div class="cards">
    <div class="card"><h2>GOAL</h2><p>You keep the lighthouse telegraph on Gullstone Island. Islanders need words wired to the mainland: wire the words each telegram asks for (3 ANIMALS, 2 FRUIT…) before its fuse burns out. Deliver all ${TELEGRAMS_PER_NIGHT} by dawn.</p></div>
    <div class="card"><h2>CONTROLS</h2><p><span class="kbd">A–Z</span> type &nbsp; <span class="kbd">ENTER</span> send &nbsp; <span class="kbd">⌫</span> erase &nbsp; <span class="kbd">1</span> ★ wild letter &nbsp; <span class="kbd">ESC</span> ×2 abandon telegram (−1 lamp) &nbsp; or click the keys. Between telegrams pick a repair with <span class="kbd">1</span><span class="kbd">2</span><span class="kbd">3</span>.</p></div>
    <div class="card twist"><h2>THE TWIST: THE KEYS WEAR OUT</h2><p>Each letter you <b>send</b> spends 1 charge on its key. At 0 the key <b>cracks for good</b>. Vowels have 6 charges, most keys 4. Every word is a budget: plan around a dying keyboard. Missed fuses cost a lamp — lose all 3 and the light goes out.</p></div>
    <div class="card code"><h2>WORDPLAY: HIDDEN CODE WORDS</h2><p>Each telegram hides a code word, like <b>S·O·S</b>. Make the <b>first letters</b> of your words spell it — <b>S</b>ALMON, <b>O</b>TTER, <b>S</b>EAL — for +30 a letter and +150 when decoded. But the code chooses which keys you must wear down.</p></div>
  </div>
  <div class="demo">
    <h3>WHAT ONE WORD COSTS</h3>
    <div class="row">${miniKey('A', 6, 6)}<span class="arrow">→</span>${miniKey('A', 3, 6, 'low')}<div class="note">Wire <b>BANANA</b>: the A key pays <b>3</b>, N pays 2, B pays 1.</div></div>
    <div class="row">${miniKey('E', 1, 6, 'last')}<span class="arrow">→</span>${miniKey('E', 0, 6, 'cracked')}<div class="note">Last charge? Sending it scores a <b>LAST TAP +25</b>… but E is gone for the night.</div></div>
    <div class="note">Score: 10 per letter × streak (up to ×3) · fuse seconds left pay bonus · every key that survives to dawn +15.</div>
  </div>
  <div class="demo codedemo">
    <h3>A HIDDEN CODE WORD, DECODED</h3>
    <div class="acro">
      <div><i>S</i><span>SALMON</span></div><div><i>O</i><span>OTTER</span></div><div><i>S</i><span>SEAL</span></div>
    </div>
    <div class="note">3 SEA WORDS · first letters spell <b>S·O·S</b> → <b>+150</b></div>
  </div>
  <div class="start">PRESS ENTER TO BEGIN THE NIGHT SHIFT</div>
  <div class="hintbar"><span><kbd>ENTER</kbd> start</span><span><kbd>M</kbd> sound on/off</span><span>Plurals count · each word once per night</span></div>`;
}
