// Synthesized lake sounds: no audio files, just oscillators and noise.
// A cast whoosh, a bite plip, a creaking line, a landed splash, a coin.

import { G } from './state.js';

let ctx = null;
function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null) {
  if (G.muted) return;
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}

function noise(dur, gain = 0.06, lowpass = 900) {
  if (G.muted) return;
  const a = ac(); if (!a) return;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lowpass;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start();
}

export const sfx = {
  cast: () => { noise(0.35, 0.05, 1600); tone(520, 0.3, 'sine', 0.03, 180); },
  plip: () => tone(880, 0.12, 'sine', 0.07, 420),
  bite: () => { tone(1180, 0.1, 'triangle', 0.1); setTimeout(() => tone(1180, 0.12, 'triangle', 0.1), 110); },
  hook: () => { noise(0.2, 0.09, 700); tone(220, 0.25, 'sawtooth', 0.04, 330); },
  creak: (tension) => tone(90 + tension * 1.6, 0.09, 'sawtooth', 0.018),
  surge: () => tone(160, 0.35, 'sawtooth', 0.05, 90),
  snap: () => { noise(0.15, 0.12, 3000); tone(1400, 0.2, 'square', 0.05, 300); },
  land: () => { noise(0.5, 0.1, 800); tone(392, 0.3, 'triangle', 0.08); setTimeout(() => tone(587, 0.4, 'triangle', 0.08), 130); },
  coin: () => { tone(1320, 0.09, 'square', 0.04); setTimeout(() => tone(1760, 0.16, 'square', 0.04), 80); },
  release: () => { noise(0.4, 0.06, 600); tone(660, 0.4, 'sine', 0.05, 990); },
  bell: () => tone(1046, 0.8, 'sine', 0.06, 1040),
  buy: () => { tone(784, 0.12, 'triangle', 0.07); setTimeout(() => tone(1046, 0.2, 'triangle', 0.07), 100); },
  deny: () => tone(196, 0.25, 'square', 0.05, 147),
};
