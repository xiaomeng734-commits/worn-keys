// Boot and the loop: scale the 1280×800 stage to the window, route input to the game's moves,
// burn the fuse every frame and repaint the screen when the state changes.
// ?seed=N fixes the night. ?shot=title|play|bench|end stages that scene for a screenshot
// (shots.js) and sets window.__shotReady once it is painted.

import { createGame, startNight, typeKey, eraseKey, sendWord, skipTelegram, tickFuse, chooseRepair, PHASE } from './game.js';
import { WILD } from './keyboard.js';
import { sound } from './sound.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import { titleHtml } from './view/titleView.js';
import { playHtml } from './view/playView.js';
import { benchHtml } from './view/benchView.js';
import { endHtml } from './view/endView.js';

const stage = document.getElementById('stage');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const shot = params.get('shot');

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.setProperty('--scale', String(scale));
}
window.addEventListener('resize', fitStage);
fitStage();

function freshSeed() {
  return Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 1e9);
}

let game = createGame(freshSeed());
let escArmed = false;

/** Paint the current phase's screen. */
function render() {
  const html = game.phase === PHASE.TITLE ? titleHtml()
    : game.phase === PHASE.PLAY ? playHtml(game)
    : game.phase === PHASE.BENCH ? benchHtml(game)
    : endHtml(game);
  stage.innerHTML = html;
}

/** Shake or flash a key on the board after a refused press or a crack. */
function pulseKey(letter, cls) {
  const el = stage.querySelector(`[data-key="${letter}"]`);
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

function announce(text) {
  status.textContent = text;
}

function onAction(action) {
  const phase = game.phase;
  if (phase === PHASE.TITLE || phase === PHASE.END) {
    if (action.type === 'letter' && action.value === 'm') { announce(sound.toggle() ? 'Sound on' : 'Sound off'); return; }
    if (action.type === 'enter' || action.type === 'click') {
      if (phase === PHASE.END) game = createGame(Math.floor(Math.random() * 1e9));
      startNight(game);
      render();
    }
    return;
  }
  if (phase === PHASE.BENCH) {
    if (action.type === 'number') {
      chooseRepair(game, action.value - 1);
      sound.click();
      render();
    }
    return;
  }
  // PLAY
  if (action.type !== 'escape') escArmed = false;
  if (action.type === 'letter' || (action.type === 'number' && action.value === 1)) {
    const ch = action.type === 'number' ? WILD : action.value;
    if (typeKey(game, ch)) sound.click();
    else { sound.rejected(); render(); pulseKey(ch, 'shake'); return; }
    render();
  } else if (action.type === 'erase') {
    eraseKey(game);
    render();
  } else if (action.type === 'enter') {
    const before = game.index;
    const result = sendWord(game);
    if (!result) return;
    if (result.ok) {
      if (result.cracked.length) sound.crack(); else sound.wired();
      if (game.phase !== PHASE.PLAY || game.index !== before) sound.delivered();
      announce(`${result.word} wired, ${result.points} points`);
    } else {
      sound.rejected();
      announce(result.reason);
    }
    render();
    if (result.ok) result.cracked.forEach((c) => pulseKey(c, 'flash-crack'));
  } else if (action.type === 'escape') {
    if (escArmed) { skipTelegram(game); escArmed = false; render(); return; }
    escArmed = true;
    game.flash = { kind: 'info', text: 'Press ESC again to abandon this telegram (costs 1 lamp).', id: (game.flash?.id ?? 0) + 1 };
    render();
  }
}

function loop() {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (game.phase === PHASE.PLAY) {
      const before = game.phase;
      tickFuse(game, dt);
      if (game.phase !== before) { sound.rejected(); render(); }
      else {
        const bar = document.getElementById('fusebar');
        const text = document.getElementById('fusetext');
        if (bar) bar.style.width = `${(game.timeLeft / (game.night[game.index].fuse + game.fuseBonus)) * 100}%`;
        if (text) text.textContent = `${Math.ceil(game.timeLeft)} s`;
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// A hidden tab does not burn the fuse: requestAnimationFrame stops while hidden and dt is capped.
if (shot) {
  game = stageShot(shot, Number.isInteger(seedParam) ? seedParam : 7);
  render();
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
} else {
  render();
  bindInput(stage, onAction);
  loop();
}
