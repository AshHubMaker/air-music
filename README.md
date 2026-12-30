# Air Strings

Play guitar, harp and drums in the air with your webcam. Air Strings tracks your hands in the browser and turns finger movement into sound. No install, no server, no account.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Deploy](https://github.com/jmrashed/air-music/actions/workflows/pages.yml/badge.svg)](https://github.com/jmrashed/air-music/actions/workflows/pages.yml)

**Live demo:** https://jmrashed.github.io/air-music/

## Features

- **Guitar**: strum six strings with one hand; pick the chord with the other hand in the left zone.
- **Harp**: ten strings, every note in key, play with both hands.
- **Drums**: tap the pads with your fingertips.
- **Recording**: capture the canvas and audio as a video file (MP4 or WebM, depending on the browser).
- Velocity-sensitive: faster movement plays louder.
- Everything runs locally. Camera frames never leave your machine.

## Controls

| Input | Action |
| --- | --- |
| `1` / `2` / `3` | Switch to guitar / harp / drums |
| `R` | Start or stop recording |

Guitar chords are chosen by how many fingers the chord hand holds up:

| Fingers | Fist | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| Chord | Em | C | G | Am | F | D |

## Getting started

The app is a single `index.html` file. Browsers only grant camera access on `https://` or `localhost`, so serve it locally instead of opening the file directly:

```sh
git clone https://github.com/jmrashed/air-music.git
cd air-music
python3 -m http.server 8000
# or: npx serve .
```

Open http://localhost:8000, click **Start camera** and allow camera access.

### Requirements

- A recent Chromium-based browser, Firefox or Safari with WebGL and Web Audio
- A webcam
- Good, even lighting helps tracking

## How it works

1. [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) detects up to two hands and 21 landmarks per hand on each video frame.
2. Fingertip speed and position are checked against the strings or pads on screen. Crossing a string or hitting a pad above a minimum speed triggers a note.
3. Notes are synthesized with the Web Audio API: Karplus-Strong plucked strings for guitar and harp, oscillators and filtered noise for drums.
4. The video, overlays and audio are drawn to one canvas and recorded with `MediaRecorder`.

Tuning constants such as `MIN_SPEED`, `COOLDOWN_MS` and `CHORD_ZONE` are at the top of the script in `index.html`.

## Privacy

Hand tracking runs entirely in your browser. The page downloads the MediaPipe library and model from public CDNs (jsDelivr and Google Storage); no video, audio or tracking data is sent anywhere. Recordings are saved straight to your device.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) before opening a pull request. To report a vulnerability, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © jmrashed

MediaPipe is licensed under the Apache License 2.0 by Google.
