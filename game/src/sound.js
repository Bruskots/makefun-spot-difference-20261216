// sound.js — tiny WebAudio synth: chimes, splashes and a gentle bubble loop.
// No audio files; every note is generated, so the game stays fully offline.

let audioContext = null;
let muted = false;
let bubbleTimer = null;

function ensureContext() {
  if (!audioContext) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return null;
    audioContext = new Factory();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function tone(freq, startOffset, duration, type = "sine", volume = 0.16, slideTo = null) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + startOffset;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(freq, start);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

export function playFound(streak = 1) {
  const base = 660 + Math.min(streak, 8) * 45;
  tone(base, 0, 0.22, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.28, "sine", 0.16);
  tone(base * 2, 0.14, 0.34, "triangle", 0.12);
}

export function playWrong() {
  tone(190, 0, 0.28, "sawtooth", 0.07, 120);
  tone(140, 0.05, 0.3, "triangle", 0.1, 90);
}

export function playHint() {
  tone(880, 0, 0.4, "sine", 0.1, 1320);
  tone(1320, 0.12, 0.4, "sine", 0.07, 1760);
}

export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((freq, i) => tone(freq, i * 0.13, 0.5, "triangle", 0.16));
  tone(1568, 0.72, 0.8, "sine", 0.14);
}

export function playLose() {
  [392, 330, 262, 196].forEach((freq, i) => tone(freq, i * 0.18, 0.45, "triangle", 0.13));
}

export function playTick(urgent = false) {
  // tide-clock heartbeat for the final ten seconds
  tone(urgent ? 1180 : 940, 0, 0.09, "sine", 0.06);
}

export function playClick() {
  tone(520, 0, 0.09, "triangle", 0.07, 700);
}

export function startAmbience() {
  ensureContext();
  if (bubbleTimer) return;
  const bubble = () => {
    if (!muted) {
      const freq = 380 + Math.random() * 520;
      tone(freq, 0, 0.16, "sine", 0.028, freq * 1.7);
    }
    bubbleTimer = window.setTimeout(bubble, 900 + Math.random() * 2200);
  };
  bubble();
}

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}
