// Telegraph sounds made with WebAudio (no files): a key click, a dit-dah when a word is wired,
// a buzz on a rejection and a crunch when a key cracks. M toggles sound; it starts on.

let context = null;
let muted = false;

function ctx() {
  if (!context) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  return context;
}

function beep(freq, start, length, type = 'square', gain = 0.05) {
  const c = ctx();
  if (!c || muted) return;
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, c.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + length);
  osc.connect(amp).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + length + 0.02);
}

export const sound = {
  toggle() { muted = !muted; return !muted; },
  click() { beep(1800, 0, 0.03, 'square', 0.03); },
  wired() { beep(880, 0, 0.07); beep(880, 0.1, 0.22); },
  rejected() { beep(160, 0, 0.25, 'sawtooth', 0.05); },
  crack() { beep(90, 0, 0.3, 'sawtooth', 0.08); beep(60, 0.05, 0.3, 'square', 0.05); },
  delivered() { [660, 880, 1100].forEach((f, i) => beep(f, i * 0.12, 0.18, 'triangle', 0.06)); },
};
