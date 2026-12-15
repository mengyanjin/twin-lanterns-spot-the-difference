// Twin Lanterns sound: everything is synthesized with WebAudio, no audio files.
// A soft music-box loop under the game, chimes for finds, a low buzz for misses.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let step = 0;

// A gentle pentatonic music-box pattern (C major), two bars, played sparsely.
const MELODY = [523.25, 0, 659.25, 0, 783.99, 0, 659.25, 0, 587.33, 0, 523.25, 0, 440, 0, 523.25, 0,
  493.88, 0, 587.33, 0, 783.99, 0, 880, 0, 783.99, 0, 659.25, 0, 587.33, 0, 0, 0];
const BASS = [130.81, 0, 0, 0, 196, 0, 0, 0, 174.61, 0, 0, 0, 196, 0, 0, 0,
  146.83, 0, 0, 0, 196, 0, 0, 0, 164.81, 0, 0, 0, 130.81, 0, 0, 0];

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return true;
}

function tone(freq, { type = 'sine', dur = 0.3, vol = 0.2, at = 0, slide = 0 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function unlockAudio() { if (ensure()) startMusic(); }
export function isMuted() { return muted; }
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.9;
  return muted;
}

function startMusic() {
  if (musicTimer || !ctx) return;
  const tick = () => {
    if (!muted) {
      const m = MELODY[step % MELODY.length];
      const b = BASS[step % BASS.length];
      if (m) { tone(m, { type: 'triangle', dur: 0.9, vol: 0.055 }); tone(m * 2, { dur: 0.5, vol: 0.016 }); }
      if (b) tone(b, { type: 'sine', dur: 1.6, vol: 0.07 });
    }
    step++;
  };
  tick();
  musicTimer = setInterval(tick, 340);
}

export const sfx = {
  click() { tone(660, { type: 'triangle', dur: 0.09, vol: 0.1 }); },
  found(combo = 1) {
    const base = 659.25 * Math.pow(1.0595, Math.min(combo - 1, 7));
    tone(base, { type: 'triangle', dur: 0.35, vol: 0.16 });
    tone(base * 1.25, { type: 'triangle', dur: 0.4, vol: 0.14, at: 0.07 });
    tone(base * 1.5, { dur: 0.55, vol: 0.12, at: 0.14 });
    tone(base * 2, { dur: 0.7, vol: 0.07, at: 0.2 });
  },
  wrong() { tone(196, { type: 'sawtooth', dur: 0.22, vol: 0.07, slide: -70 }); tone(147, { type: 'square', dur: 0.2, vol: 0.04, at: 0.02 }); },
  hint() { tone(1174.66, { dur: 0.5, vol: 0.1 }); tone(1567.98, { dur: 0.6, vol: 0.08, at: 0.12 }); },
  complete() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.8, vol: 0.15, at: i * 0.13 }));
    tone(261.63, { dur: 1.6, vol: 0.1, at: 0.1 });
    tone(392, { dur: 1.6, vol: 0.08, at: 0.23 });
  },
  star(i) { tone(880 * Math.pow(1.189, i), { type: 'triangle', dur: 0.6, vol: 0.14 }); },
};
