# ECHO OF TIME — Competition Edition v1.0

> Every failure creates an ally.

A sci-fi browser puzzle adventure where 30-second time loops turn previous attempts into Echoes that cooperate with the player.

**[Play the live game](https://echo-of-time-731.abjaiyad.chatgpt.site/)**

Submitted to the Astra 6.3 Game Builders Challenge.

## Features

- Eight campaign chambers and deterministic Echo replay
- Time Anchors, Temporal Paradox zones and Echo Freeze
- Daily seeded challenges, speedruns, stars and personal records
- Keyboard and touchscreen controls
- Local progress storage

## Technology

HTML, CSS and JavaScript; a 60 Hz simulation, browser rendering and local storage. No backend, API keys or npm dependencies are required by the standalone export.

## Source and local setup

The complete source export is pending upload. Once present, run from the repository root:

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Visit http://127.0.0.1:8000/.

## Testing

The export includes `test.cjs`, `challenge.cjs`, `records.cjs` and `release.cjs`, runnable with Node.js 24. The developer reported 27 successful manual gameplay checks during development.

## Development and credits

Created by Amad Bin Jaiyad through iterative AI-assisted development with ChatGPT, creative direction, gameplay testing and deployment. Competition results are pending. No open-source license has been selected; asset redistribution rights should be confirmed before reuse.
