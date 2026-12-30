import { settings } from "./settings.js";

let audio, bus, master, recordDest, noiseBuffer;
const buffers = new Map();

export const isAudioReady = () => Boolean(audio);
export const audioState = () => (audio ? audio.state : "-");
export const recordingAudioTracks = () => recordDest.stream.getAudioTracks();

export function setVolume(value) {
  if (master) master.gain.value = value;
}

export async function startAudio() {
  if (!audio) setupAudio();
  await audio.resume();
}

function setupAudio() {
  audio = new AudioContext({ latencyHint: "interactive" });
  const comp = audio.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 4;
  bus = audio.createGain();
  const reverb = audio.createConvolver();
  reverb.buffer = impulse(2.2);
  const wet = audio.createGain();
  wet.gain.value = 0.22;
  bus.connect(comp);
  bus.connect(reverb).connect(wet).connect(comp);
  master = audio.createGain();
  master.gain.value = settings.volume;
  comp.connect(master);
  master.connect(audio.destination);
  recordDest = audio.createMediaStreamDestination();
  master.connect(recordDest);

  noiseBuffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const nd = noiseBuffer.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
}

function impulse(seconds) {
  const len = Math.floor(audio.sampleRate * seconds);
  const buf = audio.createBuffer(2, len, audio.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  return buf;
}

// Karplus-Strong plucked string, rendered once per note and cached.
export function pluckBuffer(midi) {
  if (buffers.has(midi)) return buffers.get(midi);
  const sr = audio.sampleRate;
  const freq = 440 * Math.pow(2, (midi - 69) / 12);
  const period = Math.round(sr / freq);
  const length = Math.floor(sr * 4);
  const buf = audio.createBuffer(1, length, sr);
  const out = buf.getChannelData(0);
  const ring = new Float32Array(period);
  let last = 0;
  for (let i = 0; i < period; i++) {
    last = last * 0.5 + (Math.random() * 2 - 1) * 0.5;   // slightly low-passed noise = warmer attack
    ring[i] = last;
  }
  const t60 = 3.5 - (midi - 40) * 0.04;                   // low strings ring longer
  const decay = Math.pow(10, -3 / (t60 * freq));          // per-period loss for that ring time
  let idx = 0;
  for (let n = 0; n < length; n++) {
    const next = (idx + 1) % period;
    const v = ring[idx];
    out[n] = v;
    ring[idx] = decay * 0.5 * (v + ring[next]);
    idx = next;
  }
  buffers.set(midi, buf);
  return buf;
}

function panner(pan) {
  const p = audio.createStereoPanner();
  p.pan.value = pan;
  p.connect(bus);
  return p;
}

export function playNote(midi, velocity, pan = 0) {
  if (audio.state !== "running") audio.resume();
  const src = audio.createBufferSource();
  src.buffer = pluckBuffer(midi);
  const gain = audio.createGain();
  gain.gain.value = 0.25 + 0.75 * velocity;
  src.connect(gain).connect(panner(pan));
  src.start();
}

function envelope(g, t, peak, decay) {
  g.gain.setValueAtTime(peak, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + decay);
}

function tone(type, f0, f1, decay, peak, t, out) {
  const o = audio.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + decay * 0.5);
  const g = audio.createGain();
  envelope(g, t, peak, decay);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + decay + 0.05);
}

function noise(filterType, freq, decay, peak, t, out) {
  const s = audio.createBufferSource();
  s.buffer = noiseBuffer;
  const f = audio.createBiquadFilter();
  f.type = filterType;
  f.frequency.value = freq;
  const g = audio.createGain();
  envelope(g, t, peak, decay);
  s.connect(f).connect(g).connect(out);
  s.start(t);
  s.stop(t + decay + 0.05);
}

const DRUMS = {
  kick:  (t, o, v) => tone("sine", 160, 45, 0.45, 1.2 * v, t, o),
  snare: (t, o, v) => { noise("highpass", 1200, 0.22, 0.8 * v, t, o); tone("triangle", 220, 160, 0.12, 0.5 * v, t, o); },
  hihat: (t, o, v) => noise("highpass", 7000, 0.06, 0.5 * v, t, o),
  tom:   (t, o, v) => tone("sine", 240, 120, 0.35, 0.9 * v, t, o),
  crash: (t, o, v) => noise("highpass", 4500, 1.3, 0.45 * v, t, o),
};

export function playDrum(kind, velocity, pan) {
  if (audio.state !== "running") audio.resume();
  DRUMS[kind](audio.currentTime, panner(pan), 0.4 + 0.6 * velocity);
}
