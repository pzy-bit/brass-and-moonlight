// Tiny synthesized sound kit: no samples, no network. Every noise in the
// room — a key turning, a dial clicking, the clock chiming — is a few
// oscillators shaped by an envelope, created lazily on first interaction
// so the browser's autoplay rules are respected.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, { at = 0, dur = 0.18, type = "sine", gain = 0.16, slide = 0 } = {}) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ at = 0, dur = 0.12, gain = 0.08, freq = 900 } = {}) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = 1.1;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, { dur: 0.06, type: "triangle", gain: 0.08 }); },
  examine() { tone(392, { dur: 0.12, type: "triangle", gain: 0.09 }); tone(523, { at: 0.07, dur: 0.14, type: "triangle", gain: 0.08 }); },
  pickup() { tone(784, { dur: 0.1, type: "sine", gain: 0.14 }); tone(1175, { at: 0.09, dur: 0.22, type: "sine", gain: 0.13 }); },
  denied() { tone(196, { dur: 0.2, type: "square", gain: 0.05 }); tone(185, { at: 0.13, dur: 0.26, type: "square", gain: 0.05 }); },
  keypad() { tone(880, { dur: 0.07, type: "square", gain: 0.045 }); },
  dial() { noise({ dur: 0.05, gain: 0.1, freq: 2100 }); tone(1180, { dur: 0.05, type: "triangle", gain: 0.06 }); },
  drawer() { noise({ dur: 0.35, gain: 0.1, freq: 420 }); tone(147, { dur: 0.3, type: "triangle", gain: 0.08, slide: -40 }); },
  unlock() {
    noise({ dur: 0.07, gain: 0.12, freq: 2600 });
    tone(523, { at: 0.08, dur: 0.16, type: "triangle", gain: 0.13 });
    tone(784, { at: 0.2, dur: 0.3, type: "triangle", gain: 0.13 });
  },
  screw() { for (let i = 0; i < 4; i++) noise({ at: i * 0.11, dur: 0.05, gain: 0.07, freq: 1500 + i * 200 }); },
  wind() { for (let i = 0; i < 6; i++) tone(440 + i * 55, { at: i * 0.09, dur: 0.09, type: "triangle", gain: 0.07 }); },
  chime() {
    [659, 784, 988, 1319].forEach((f, i) => {
      tone(f, { at: i * 0.22, dur: 0.9, type: "sine", gain: 0.15 });
      tone(f * 2, { at: i * 0.22, dur: 0.5, type: "sine", gain: 0.045 });
    });
  },
  cuckoo() { tone(740, { dur: 0.16, type: "sine", gain: 0.14 }); tone(587, { at: 0.2, dur: 0.28, type: "sine", gain: 0.14 }); },
  escape() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, { at: i * 0.16, dur: 0.8, type: "triangle", gain: 0.14 }));
    noise({ at: 0.1, dur: 0.7, gain: 0.05, freq: 600 });
  },
};
