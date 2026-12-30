// Keep the version in sync with the import at the top of tracking.js.
export const MEDIAPIPE_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
export const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

// MIDI note per string, low E first; null = muted string.
export const OPEN = [40, 45, 50, 55, 59, 64];
export const CHORDS = {
  Em: [40, 47, 52, 55, 59, 64],
  C:  [null, 48, 52, 55, 60, 64],
  G:  [43, 47, 50, 55, 59, 67],
  Am: [null, 45, 52, 57, 60, 64],
  F:  [41, 48, 53, 57, 60, 65],
  D:  [null, null, 50, 57, 62, 66],
};
export const CHORD_BY_FINGERS = ["Em", "C", "G", "Am", "F", "D"];
// C major pentatonic, high notes at the top.
export const HARP = [81, 79, 76, 74, 72, 69, 67, 64, 62, 60];
export const PADS = [
  { kind: "hihat", fx: 0.2,  fy: 0.42, color: "#ffd43b" },
  { kind: "snare", fx: 0.37, fy: 0.66, color: "#ff6b6b" },
  { kind: "kick",  fx: 0.5,  fy: 0.84, color: "#da77f2" },
  { kind: "tom",   fx: 0.63, fy: 0.66, color: "#4dabf7" },
  { kind: "crash", fx: 0.8,  fy: 0.42, color: "#a9e34b" },
];
export const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

export const CHORD_ZONE = 0.3;           // left fraction of the screen reserved for the chord hand in guitar mode
export const STRUM_TIPS = [8, 12];       // index and middle fingertips
export const MIN_SPEED = 250;            // px/s needed to count as a pluck or hit
export const COOLDOWN_MS = 90;
export const MAX_FRAME_GAP_MS = 400;
export const HAND_CONNECTIONS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
