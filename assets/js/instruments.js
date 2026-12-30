import { CHORDS, CHORD_ZONE, COOLDOWN_MS, HARP, MAX_FRAME_GAP_MS, NOTE_NAMES, OPEN, STRUM_TIPS } from "./config.js";
import { log } from "./dom.js";
import { playDrum, playNote } from "./audio.js";
import { toScreen } from "./layout.js";
import { minSpeed } from "./settings.js";
import { state } from "./state.js";

const prevTips = new Map();       // "hand:tip" -> {x, y, t}

export const resetMotion = () => prevTips.clear();

export const isChordHand = lms => state.mode === "guitar" && toScreen(lms[0]).x < state.W * CHORD_ZONE;

export function noteName(midi) {
  return NOTE_NAMES[midi % 12] + (Math.floor(midi / 12) - 1);
}

export function noteFor(i) {
  if (state.mode === "harp") return HARP[i];
  return (state.currentChord ? CHORDS[state.currentChord] : OPEN)[i];
}

function tipMotion(key, lm, now) {
  const p = toScreen(lm);
  const prev = prevTips.get(key);
  prevTips.set(key, { ...p, t: now });
  if (!prev || now - prev.t > MAX_FRAME_GAP_MS || now <= prev.t) return null;
  const speed = Math.hypot(p.x - prev.x, p.y - prev.y) / ((now - prev.t) / 1000);
  return speed < minSpeed() ? null : { prev, p, speed };
}

function velocityOf(speed) {
  return Math.min(1, (speed - minSpeed()) / 3000 + 0.2);
}

function burst(x, y, color, count) {
  for (let k = 0; k < count; k++) {
    state.sparks.push({ x, y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, life: 1, color });
  }
}

export function checkStrings(handIdx, lms, now) {
  for (const tip of STRUM_TIPS) {
    const m = tipMotion(handIdx + ":" + tip, lms[tip], now);
    if (!m) continue;
    const { prev, p, speed } = m;
    for (const s of state.strings) {
      if ((prev.y - s.y) * (p.y - s.y) > 0) continue;
      const cx = prev.x + (p.x - prev.x) * ((s.y - prev.y) / (p.y - prev.y || 1e-6));
      if (cx < s.x0 || cx > s.x1 || now - s.lastHit < COOLDOWN_MS) continue;
      s.lastHit = now;
      pluckString(s, cx, speed);
    }
  }
}

function pluckString(s, x, speed) {
  const midi = noteFor(s.i);
  const velocity = velocityOf(speed);
  s.amp = 6 + velocity * 14;
  burst(x, s.y, s.color, 14);
  if (midi == null) {
    log(`> flick ${Math.round(speed)} px/s   -> mute s${s.i + 1}`);
    return;
  }
  playNote(midi, velocity, (s.i / (state.strings.length - 1)) * 1.2 - 0.6);
  log(`> flick ${Math.round(speed)} px/s   -> play ${noteName(midi)}`, "play");
}

export function checkPads(handIdx, lms, now) {
  for (const tip of STRUM_TIPS) {
    const m = tipMotion(handIdx + ":" + tip, lms[tip], now);
    if (!m) continue;
    const { prev, p, speed } = m;
    for (const pad of state.pads) {
      const inside = Math.hypot(p.x - pad.x, p.y - pad.y) < pad.r;
      const wasInside = Math.hypot(prev.x - pad.x, prev.y - pad.y) < pad.r;
      if (!inside || wasInside || now - pad.lastHit < COOLDOWN_MS) continue;
      pad.lastHit = now;
      const velocity = velocityOf(speed);
      pad.flash = 0.4 + velocity * 0.6;
      burst(p.x, p.y, pad.color, 20);
      playDrum(pad.kind, velocity, (pad.x / state.W) * 1.2 - 0.6);
      log(`> hit ${Math.round(speed)} px/s     -> ${pad.kind}`, "play");
    }
  }
}
