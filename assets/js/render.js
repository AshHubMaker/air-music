import { CHORD_ZONE, HAND_CONNECTIONS } from "./config.js";
import { ctx, recBtn, video } from "./dom.js";
import { noteFor, noteName } from "./instruments.js";
import { toScreen } from "./layout.js";
import { recordingElapsed } from "./recorder.js";
import { state, view } from "./state.js";

export function drawVideo() {
  const { W, H } = state;
  ctx.save();
  ctx.translate(W, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, view.dx, view.dy, view.dw, view.dh);
  ctx.restore();
  ctx.fillStyle = "rgba(5, 6, 10, 0.45)";
  ctx.fillRect(0, 0, W, H);
}

export function drawChordZone() {
  const { W, H } = state;
  ctx.fillStyle = "rgba(77,171,247,0.07)";
  ctx.fillRect(0, 0, W * CHORD_ZONE, H);
  ctx.strokeStyle = "rgba(77,171,247,0.35)";
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.moveTo(W * CHORD_ZONE, 0);
  ctx.lineTo(W * CHORD_ZONE, H);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#9aa4b2";
  ctx.font = "13px ui-monospace, monospace";
  ctx.fillText("chord", 16, 70);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 44px ui-monospace, monospace";
  ctx.fillText(state.currentChord || "open", 16, 114);
}

export function drawStrings() {
  for (const s of state.strings) {
    const midi = noteFor(s.i);
    const muted = midi == null;
    s.amp *= 0.92;
    s.phase += 0.9;
    ctx.save();
    ctx.strokeStyle = muted ? "rgba(140,140,150,0.35)" : s.color;
    ctx.shadowColor = s.color;
    ctx.shadowBlur = muted ? 0 : 8 + s.amp * 2;
    ctx.lineWidth = state.mode === "guitar" ? 1.5 + (5 - s.i) * 0.5 : 2;
    ctx.beginPath();
    const len = s.x1 - s.x0;
    for (let k = 0; k <= 60; k++) {
      const x = s.x0 + (len * k) / 60;
      const y = s.y + Math.sin(s.phase + k * 0.5) * s.amp * Math.sin(Math.PI * (k / 60));
      k === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = muted ? "rgba(140,140,150,0.6)" : "#e6e9ef";
    ctx.font = "12px ui-monospace, monospace";
    ctx.fillText(muted ? "x" : noteName(midi), s.x1 - 34, s.y - 8);
  }
}

export function drawPads() {
  for (const pad of state.pads) {
    pad.flash *= 0.88;
    ctx.save();
    ctx.shadowColor = pad.color;
    ctx.shadowBlur = 10 + pad.flash * 40;
    ctx.strokeStyle = pad.color;
    ctx.lineWidth = 3;
    ctx.fillStyle = `rgba(255,255,255,${0.05 + pad.flash * 0.35})`;
    ctx.beginPath();
    ctx.arc(pad.x, pad.y, pad.r * (1 + pad.flash * 0.08), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#e6e9ef";
    ctx.font = "bold 14px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText(pad.kind.toUpperCase(), pad.x, pad.y + 5);
    ctx.textAlign = "left";
  }
}

export function drawSparks() {
  const { sparks } = state;
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life -= 0.03;
    if (p.life <= 0) { sparks.splice(i, 1); continue; }
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 2.5, 2.5);
  }
  ctx.globalAlpha = 1;
}

export function drawHand(lms, isChordHand) {
  const pts = lms.map(toScreen);
  ctx.strokeStyle = isChordHand ? "#4dabf7" : "#ff4d4d";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const [a, b] of HAND_CONNECTIONS) {
    ctx.moveTo(pts[a].x, pts[a].y);
    ctx.lineTo(pts[b].x, pts[b].y);
  }
  ctx.stroke();
  ctx.fillStyle = "#a3e635";
  for (const p of pts) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawWatermark(now) {
  const { W, H } = state;
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = "bold 14px ui-monospace, monospace";
  ctx.fillText("AIR STRINGS · " + state.mode.toUpperCase(), 16, H - 18);
  const elapsed = recordingElapsed(now);
  if (elapsed !== null) {
    const secs = Math.floor(elapsed / 1000);
    recBtn.textContent = `R Stop ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
    if (Math.floor(now / 500) % 2) {
      ctx.fillStyle = "#ff3b3b";
      ctx.beginPath();
      ctx.arc(W - 120, 76, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
