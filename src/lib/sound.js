/**
 * Every sound is made on the spot with the Web Audio API, so there are no
 * files to download. Sounds only follow a press, never scrolling or hovering.
 */
const KEY = 'sound';
let ctx;
let out;
let allowed = true;
const listeners = new Set();

export const sound = {
  get on() {
    if (!allowed || typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(KEY) !== 'off';
    } catch {
      return true;
    }
  },
  setAllowed(v) {
    allowed = v;
  },
  toggle() {
    const next = !sound.on;
    try {
      localStorage.setItem(KEY, next ? 'on' : 'off');
    } catch {
      /* private mode: the choice just won't be remembered */
    }
    listeners.forEach((f) => f());
    if (next) play('pop');
  },
  subscribe(f) {
    listeners.add(f);
    return () => listeners.delete(f);
  },
};

function start() {
  if (!ctx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    ctx = new Ctx();
    const squash = ctx.createDynamicsCompressor();
    out = ctx.createGain();
    out.gain.value = 0.32;
    out.connect(squash).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return true;
}

function envelope(t, peak, attack, length) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  g.connect(out);
  return g;
}

function hiss(t, length, type, from, to, peak) {
  const n = Math.ceil(ctx.sampleRate * length);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = 1.2;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + length);
  src.connect(f).connect(envelope(t, peak, length * 0.15, length));
  src.start(t);
}

function reed(t, length, pitches, peak) {
  const osc = ctx.createOscillator();
  osc.type = 'square';
  const step = length / (pitches.length - 1);
  osc.frequency.setValueAtTime(pitches[0], t);
  pitches.slice(1).forEach((p, i) => osc.frequency.exponentialRampToValueAtTime(p, t + step * (i + 1)));
  const body = ctx.createBiquadFilter();
  body.type = 'bandpass';
  body.frequency.value = 1700;
  body.Q.value = 1.6;
  osc.connect(body).connect(envelope(t, peak, 0.012, length));
  osc.start(t);
  osc.stop(t + length + 0.05);
}

const SOUNDS = {
  // air out through the squeaker, then a smaller breath back in
  squeak(t) {
    const k = 0.92 + Math.random() * 0.18;
    reed(t, 0.17, [620 * k, 1180 * k, 980 * k], 0.9);
    hiss(t, 0.12, 'highpass', 3000, 5000, 0.08);
    reed(t + 0.24, 0.13, [760 * k, 1010 * k, 700 * k], 0.4);
  },
  pop(t) {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(760, t + 0.06);
    osc.connect(envelope(t, 0.4, 0.004, 0.09));
    osc.start(t);
    osc.stop(t + 0.12);
  },
  page(t) {
    hiss(t, 0.2, 'bandpass', 900, 4200, 0.32);
    hiss(t + 0.13, 0.09, 'highpass', 2400, 1400, 0.16);
  },
  sent(t) {
    hiss(t, 0.35, 'bandpass', 500, 5200, 0.3);
    [784, 988, 1319].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = f;
      osc.connect(envelope(t + 0.22 + i * 0.08, 0.35, 0.006, 0.34));
      osc.start(t + 0.22 + i * 0.08);
      osc.stop(t + 0.7 + i * 0.08);
    });
  },
};

export function play(name) {
  if (!sound.on || !start()) return;
  SOUNDS[name](ctx.currentTime + 0.01);
}
