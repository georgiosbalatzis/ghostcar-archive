# Contributing to Ghost Car

Install the locked dependencies with `npm ci`. Start Vite with `npm run dev` and open `/ghostcar/`.

Run the checks for your change:

```sh
npm run lint
npm run format:check
npm test
npm run test:e2e
npm run build
```

If Chromium is missing, install it with `npx playwright install chromium`. Browser tests use recorded and synthetic OpenF1 fixtures. The deployment checklist describes how to verify the live app.

- `src/` holds the app, timing calculations, and Three.js scene.
- `public/` holds static assets, including the car model. The prebuild step optimizes the model and checks design tokens.
- `tests/unit/` covers timing and data loading. `tests/e2e/` covers shared links and browser behavior. Both use fixtures in `tests/fixtures/`.
- `scripts/` holds the build, fixture, and screenshot tools.

Read [AGENTS.md](AGENTS.md) for replay invariants, the [architecture guide](docs/architecture/replay.md) for module ownership, and the [publishing checklist](docs/publishing/checklist.md) for release checks. Keep generated builds, browser reports, and local captures out of commits. [Previous designs and visual evidence](docs/history.md) are linked from the archive index.
