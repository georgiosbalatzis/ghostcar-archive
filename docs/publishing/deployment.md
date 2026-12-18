# Deployment

Ghost Car is served at [f1-stories.gr/ghostcar/](https://f1-stories.gr/ghostcar/). This repository's `main` branch is the source. F1 Stories builds a pinned Ghost Car commit and publishes it as part of the main site.

- `npm run build:f1stories` builds the same-origin app into `dist/`. The base defaults to `/ghostcar/`; the aggregation build may supply `APP_BASE`.
- `npm run build` builds the standalone app at the same path.
- `npm run build:legacy-redirects` builds the compatibility Pages artifact into `dist-legacy/`. The current `pages-mode.json` selects this artifact for the old `github.io` site. Redirects preserve the path, query and fragment.

To release, verify the source, then update the Ghost Car SHA in the F1 Stories source lock. After the site publishes, check the exact SHA in the [public deployment manifest](https://f1-stories.gr/deployment-manifest.json) and run the [deployment checklist](checklist.md).

See the [F1 Stories deployment architecture](https://github.com/georgiosbalatzis/f1StoriesPage/blob/main/docs/architecture/deployment-architecture.md) for aggregation and rollback. Preserve the legacy `gh-pages` branch.
