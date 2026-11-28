// Sons générés dans le navigateur (aucun fichier audio).
// - effets au clic : déclencheur photo, vinyle, papier, pellicule, toc-toc
// - ambiance : craquement de vinyle + accords lo-fi très doux

let ctx, master, ambient;
let enabled = false;

function ensure() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
}

function noiseBuffer(seconds = 1) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function burst({ at = 0, dur = 0.05, type = 'highpass', freq = 2000, q = 1, gain = 0.4, sweepTo } = {}) {
  const t0 = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(dur + 0.05);
  const f = ctx.createBiquadFilter();
  f.type = type; f.frequency.setValueAtTime(freq, t0); f.Q.value = q;
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t0); src.stop(t0 + dur + 0.05);
}

function tone({ at = 0, dur = 0.15, freq = 440, type = 'sine', gain = 0.2, slideTo } = {}) {
  const t0 = ctx.currentTime + at;
  const o = ctx.createOscillator();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

const effects = {
  shutter() {
    burst({ dur: 0.03, freq: 3000, gain: 0.5 });
    tone({ dur: 0.03, freq: 900, type: 'square', gain: 0.08 });
    burst({ at: 0.09, dur: 0.05, freq: 1800, gain: 0.35 });
  },
  vinyl() {
    burst({ dur: 0.25, type: 'bandpass', freq: 600, sweepTo: 2400, q: 3, gain: 0.5 });
    burst({ at: 0.22, dur: 0.18, type: 'bandpass', freq: 2200, sweepTo: 500, q: 3, gain: 0.35 });
  },
  paper() {
    for (let i = 0; i < 4; i++) burst({ at: i * 0.04, dur: 0.05, type: 'bandpass', freq: 3000 + Math.random() * 2000, q: 0.8, gain: 0.15 });
  },
  film() {
    for (let i = 0; i < 6; i++) burst({ at: i * 0.05, dur: 0.02, freq: 2500, gain: 0.3 });
  },
  door() {
    [0, 0.18].forEach((at) => {
      tone({ at, dur: 0.12, freq: 140, slideTo: 70, gain: 0.5 });
      burst({ at, dur: 0.06, type: 'lowpass', freq: 900, gain: 0.3 });
    });
  },
  blip() {
    tone({ dur: 0.08, freq: 660, type: 'square', gain: 0.05 });
  },
};

// --- Ambiance -------------------------------------------------------------
const CHORDS = [
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [130.81, 196.0, 246.94, 329.63], // Cmaj7
  [196.0, 246.94, 293.66, 369.99], // G(add)
];

function startAmbient() {
  if (ambient) return;
  const out = ctx.createGain();
  out.gain.setValueAtTime(0, ctx.currentTime);
  out.gain.linearRampToValueAtTime(1, ctx.currentTime + 2);
  out.connect(master);

  // craquement de vinyle
  const hiss = ctx.createBufferSource();
  hiss.buffer = noiseBuffer(3); hiss.loop = true;
  const hf = ctx.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 3500; hf.Q.value = 0.6;
  const hg = ctx.createGain(); hg.gain.value = 0.012;
  hiss.connect(hf).connect(hg).connect(out); hiss.start();

  const pops = setInterval(() => {
    if (Math.random() < 0.6) {
      const t0 = ctx.currentTime + Math.random() * 0.2;
      const s = ctx.createBufferSource(); s.buffer = noiseBuffer(0.02);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.05 + Math.random() * 0.08, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.015);
      s.connect(g).connect(out); s.start(t0);
    }
  }, 180);

  // accords lo-fi
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
  const padGain = ctx.createGain(); padGain.gain.value = 0.05;
  lp.connect(padGain).connect(out);
  let step = 0;
  const playChord = () => {
    const t0 = ctx.currentTime;
    CHORDS[step++ % CHORDS.length].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = 'triangle';
      o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 14;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.25, t0 + 0.8 + i * 0.05);
      g.gain.linearRampToValueAtTime(0, t0 + 4.4);
      o.connect(g).connect(lp); o.start(t0); o.stop(t0 + 4.5);
    });
  };
  playChord();
  const chords = setInterval(playChord, 4000);

  ambient = { out, hiss, pops, chords };
}

function stopAmbient() {
  if (!ambient) return;
  const { out, hiss, pops, chords } = ambient;
  clearInterval(pops); clearInterval(chords);
  out.gain.cancelScheduledValues(ctx.currentTime);
  out.gain.setValueAtTime(out.gain.value, ctx.currentTime);
  out.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
  setTimeout(() => { hiss.stop(); out.disconnect(); }, 700);
  ambient = null;
}

export function setSound(on) {
  enabled = on;
  if (on) { ensure(); startAmbient(); } else if (ctx) stopAmbient();
}

export function play(name) {
  if (!enabled) return;
  ensure();
  (effects[name] ?? effects.blip)();
}
