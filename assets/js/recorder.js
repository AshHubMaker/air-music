import { canvas, log, recBtn } from "./dom.js";
import { recordingAudioTracks } from "./audio.js";

let recorder = null, recStart = 0;

// Milliseconds since recording started, or null when not recording.
export const recordingElapsed = now => (recorder ? now - recStart : null);

export function toggleRecord() {
  if (recorder) recorder.stop();
  else startRecording();
}

function startRecording() {
  const videoTrack = canvas.captureStream(30).getVideoTracks()[0];
  const stream = new MediaStream([videoTrack, ...recordingAudioTracks()]);
  const mimeType = ["video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm"].find(t => MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 });
  const chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.onstop = () => {
    videoTrack.stop();
    const blob = new Blob(chunks, { type: rec.mimeType });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `air-strings-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.${rec.mimeType.includes("mp4") ? "mp4" : "webm"}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    recorder = null;
    recBtn.classList.remove("recording");
    recBtn.textContent = "R Record";
    log("> saved video");
  };
  rec.start(1000);
  recorder = rec;
  recStart = performance.now();
  recBtn.classList.add("recording");
  log("> recording");
}
