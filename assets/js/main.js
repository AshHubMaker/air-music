import { CHORDS, CHORD_BY_FINGERS, HARP, OPEN } from "./config.js";
import { audioState, isAudioReady, playNote, pluckBuffer, startAudio } from "./audio.js";
import { audioStateEl, fpsEl, handsEl, log, modeButtons, recBtn, startBtn, startScreen, statusEl } from "./dom.js";
import { checkPads, checkStrings, isChordHand, resetMotion } from "./instruments.js";
import { layout, resize } from "./layout.js";
import { toggleRecord } from "./recorder.js";
import { drawChordZone, drawHand, drawPads, drawSparks, drawStrings, drawVideo, drawWatermark } from "./render.js";
import { state } from "./state.js";
import { CAMERA_ERRORS, countExtendedFingers, detectHands, isTracking, loadHandModel, startCamera } from "./tracking.js";

function setMode(next) {
  state.mode = next;
  state.currentChord = null;
  resetMotion();
  layout();
  modeButtons.forEach(b => b.classList.toggle("active", b.dataset.mode === next));
  log(`> mode ${next}`);
}

function updateChord(chordHand) {
  const nextChord = chordHand ? CHORD_BY_FINGERS[countExtendedFingers(chordHand)] : null;
  if (nextChord === state.currentChord) return;
  state.currentChord = nextChord;
  log(`> chord ${nextChord || "open"}`);
}

let frames = 0, fpsT = performance.now(), hands = [];

function loop() {
  const now = performance.now();

  const detected = detectHands(now);
  if (detected) {
    hands = detected;
    frames++;
    let chordHand = null;
    hands.forEach((lms, h) => {
      if (isChordHand(lms)) chordHand = lms;
      else if (state.mode === "drums") checkPads(h, lms, now);
      else checkStrings(h, lms, now);
    });
    if (state.mode === "guitar") updateChord(chordHand);
    handsEl.textContent = "hands " + hands.length;
  }

  drawVideo();
  if (state.mode === "guitar") drawChordZone();
  drawStrings();
  drawPads();
  drawSparks();
  for (const lms of hands) drawHand(lms, isChordHand(lms));
  drawWatermark(now);

  if (now - fpsT > 1000) {
    fpsEl.textContent = `${frames} fps`;
    audioStateEl.textContent = "audio " + audioState();
    frames = 0; fpsT = now;
  }
  requestAnimationFrame(loop);
}

async function start() {
  startBtn.disabled = true;
  try {
    await startAudio();

    statusEl.textContent = "Requesting camera...";
    await startCamera();
    resize();

    statusEl.textContent = "Loading hand tracking model...";
    await loadHandModel();

    for (const m of new Set([...OPEN, ...Object.values(CHORDS).flat(), ...HARP])) if (m != null) pluckBuffer(m);
    startScreen.remove();
    setMode("guitar");
    playNote(52, 0.6);
    requestAnimationFrame(loop);
  } catch (err) {
    statusEl.textContent = CAMERA_ERRORS[err.name] || "Error: " + err.message;
    startBtn.disabled = false;
    console.error(err);
  }
}

window.addEventListener("resize", resize);
startBtn.addEventListener("click", start);
recBtn.addEventListener("click", () => isAudioReady() && toggleRecord());
modeButtons.forEach(b => b.addEventListener("click", () => isAudioReady() && setMode(b.dataset.mode)));
window.addEventListener("keydown", e => {
  if (!isTracking()) return;
  if (e.key === "1") setMode("guitar");
  else if (e.key === "2") setMode("harp");
  else if (e.key === "3") setMode("drums");
  else if (e.key.toLowerCase() === "r") toggleRecord();
});
resize();
