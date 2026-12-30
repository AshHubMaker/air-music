# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Piano mode (`4`): two octaves from middle C. Each finger presses the key under it by bending down quickly, measured against its own knuckle, with velocity-sensitive additive piano synthesis.
- Floor tom and ride pads, making the drums a seven-piece kit.
- Favicon, social preview image and meta tags for link sharing.
- Redesigned start screen with instrument cards, a privacy note and step-by-step loading progress.
- Prompt to show a hand when none is visible, and a playing tip when switching instruments.
- Chord chart in the guitar chord zone, highlighting the current chord.
- Glow on the fingertips that play notes.
- Settings panel with volume, sensitivity and tracking stats, saved between visits along with the last instrument.
- How-to-play dialog (`H`), fullscreen (`F`) and settings (`S`) shortcuts, each with a top-bar button.
- 3 second countdown before recording, with a confirmation when the video is saved.

### Changed

- Drum pads trigger only on a downward strike, so pulling a finger back out no longer plays a second hit.
- Tracking stats and the event log are hidden by default (`D` to show).
- Interface uses the system font, larger touch targets and visible keyboard focus; animations respect reduced-motion settings.
- The fixed minimum swipe speed is replaced by the sensitivity setting.
- Split the single-page script into `assets/css` and per-concern JavaScript modules under `assets/js`, with images in `assets/img`.
- Camera setup falls back to any resolution and shows clear messages for common camera errors.

## [1.0.0] - 2026-12-30

### Added

- Guitar mode with six strummable strings and gesture-based chord selection (Em, C, G, Am, F, D).
- Harp mode with ten strings for two-handed play.
- Drums mode with fingertip-triggered pads.
- Velocity-sensitive Web Audio synthesis.
- Canvas and audio recording to MP4 or WebM.
- Keyboard shortcuts for switching modes and recording.

[Unreleased]: https://github.com/jmrashed/air-music/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/jmrashed/air-music/releases/tag/v1.0.0
