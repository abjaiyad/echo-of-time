# ECHO OF TIME — Competition Edition v1.0

> Every failure creates an ally.

[Play the live game](https://echo-of-time-731.abjaiyad.chatgpt.site/)

A sci-fi puzzle adventure featuring eight campaign chambers, deterministic Echo replay, Time Anchors, Temporal Paradox zones, Echo Freeze, daily challenges and speedruns. Submitted to the Astra 6.3 Game Builders Challenge. Developed through iterative AI-assisted programming, creative direction and manual gameplay testing.


Open dist/index.html in a modern browser or serve the dist folder as static files. No build, external dependencies or API keys. Use an HTTP origin for shareable links and consistent storage.

- dist/engine.js defines the 60 Hz simulator, maps and seeded selector.
- dist/game.js controls input, rendering and time stepping.
- dist/phase.js handles campaign devices, UI, audio and local progress.
- dist/edition.js handles run accounting, settings validation and visual sequences.
- dist/submission.html contains the pitch, demo script, changelog and test report.
- dist/playtest.html contains the solution guide.

Run node test.cjs, node challenge.cjs, node records.cjs and node release.cjs from the project root with Node 24. Open layout-check.html at the project root for responsive checks. The game runs without Node.

## Run locally

Open dist/index.html directly, or run the following command from the repository root if Python 3 is installed.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Visit http://127.0.0.1:8000/ and stop the server with Ctrl+C. A hosted URL is needed to share challenge links with other devices. Browser storage is scoped to the origin. A new host starts with its own records.

## GitHub

Extract the archive and add the contents of this directory to a repository. Keep dist tracked. The root index.html forwards to the bundled game and preserves challenge seeds. For static hosting, serve the repository root or dist. The game requires no npm packages, backend, account, or keys. Node is only used by the optional regression scripts.

This standalone export excludes deployment settings, historical backups, Git history, and browser data. All runtime code and media are unchanged from Competition Edition v1.0.

## Credits and licensing

Created by Amad Bin Jaiyad with AI-assisted development using ChatGPT. No open-source license has been selected. Confirm asset redistribution rights before reuse.
