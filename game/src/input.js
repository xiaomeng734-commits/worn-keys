// Keyboard and mouse into game actions: letters, ★ (the 1 key or *), Enter, Backspace, Escape
// (twice to abandon), 1-3 on the workbench, M for sound. Clicking an on-screen key or a repair
// card does the same. Each action calls onAction({ type, value }).

import { WILD } from './keyboard.js';

export function bindInput(stage, onAction) {
  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const k = event.key;
    let action = null;
    if (/^[a-zA-Z]$/.test(k)) action = { type: 'letter', value: k.toLowerCase() };
    else if (k === '1' || k === '2' || k === '3') action = { type: 'number', value: Number(k) };
    else if (k === '*') action = { type: 'letter', value: WILD };
    else if (k === 'Enter') action = { type: 'enter' };
    else if (k === 'Backspace') action = { type: 'erase' };
    else if (k === 'Escape') action = { type: 'escape' };
    if (!action || !action.type) return;
    event.preventDefault();
    onAction(action);
  });

  stage.addEventListener('click', (event) => {
    const key = event.target.closest('[data-key]');
    if (key) {
      const value = key.dataset.key;
      if (value === 'Enter') onAction({ type: 'enter' });
      else if (value === 'Backspace') onAction({ type: 'erase' });
      else onAction({ type: 'letter', value, clicked: true });
      return;
    }
    const card = event.target.closest('[data-repair]');
    if (card) {
      onAction({ type: 'number', value: Number(card.dataset.repair) + 1 });
      return;
    }
    onAction({ type: 'click' });
  });
}
