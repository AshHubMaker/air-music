# Contributing to Air Strings

Thanks for taking the time to contribute. This guide covers how to report problems, suggest ideas and send changes.

## Ground rules

- Be respectful. This project follows the [Code of Conduct](CODE_OF_CONDUCT.md).
- Report security issues privately, as described in [SECURITY.md](SECURITY.md), not in public issues.
- Keep the project dependency-free and build-free: static HTML, CSS and native JavaScript modules that run from any static host.

## Reporting bugs

Search [existing issues](https://github.com/jmrashed/air-music/issues) first. If nothing matches, open a bug report and include:

- Browser and version, operating system, and camera
- Which instrument mode you were in
- What you expected and what happened
- Any errors from the browser console

## Suggesting features

Open a feature request describing the problem it solves and how it would feel to play. New instruments, scales and gestures are all welcome.

## Development

```sh
git clone https://github.com/<your-username>/air-music.git
cd air-music
python3 -m http.server 8000
```

Open http://localhost:8000. Camera access requires `localhost` or `https://`.

There is no build step. Edit the files and reload. Code lives in `assets/js/`, one module per concern; see **Project structure** in the [README](README.md) for which file does what. Most tuning happens in `assets/js/config.js`.

## Pull requests

1. Fork the repo and create a branch from `main`: `git checkout -b feat/short-description`.
2. Keep each pull request focused on one change.
3. Test every instrument mode you touched, and recording if relevant, in at least one Chromium-based browser and one other browser where possible.
4. Update `README.md` if you change controls or behavior, and add an entry under **Unreleased** in `CHANGELOG.md`.
5. Open the pull request and fill in the template.

### Style

- Match the existing code style: plain modern JavaScript modules, 2-space indentation, double quotes.
- Name constants in `UPPER_SNAKE_CASE` and keep tunables at the top of the script.
- Prefer clear names over comments; comment only non-obvious constraints.

### Commit messages

Use the [Conventional Commits](https://www.conventionalcommits.org/) format, in the present tense:

```
feat: add pentatonic scale to harp mode
fix: prevent double triggers when a hand re-enters the frame
docs: document chord gestures
```

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
