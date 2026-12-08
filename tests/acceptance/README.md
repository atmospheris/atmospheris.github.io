# Acceptance Tests (Issue #31)

Zero-dependency Node.js (>= 20) acceptance test suite for `www.atmospheris.org`.
Designed to be framework-agnostic so it passes on both the `vite-ssg` baseline and the Astro 7 + Vue islands + Tailwind 4 migration.

## Usage

From the repository root:

```bash
node tests/acceptance/run.mjs
```

To reuse an existing `dist/` directory without re-running `npm run build`:

```bash
node tests/acceptance/run.mjs --no-build
# or
SKIP_BUILD=1 node tests/acceptance/run.mjs
```

## What It Checks

1. **Build**: Runs `npm run build` and verifies `dist/` is produced.
2. **Routes**: Starts an internal `node:http` static server over `dist/` emulating GitHub Pages directory-index + `.html` + `404.html` fallback behavior, then checks all 15 routes return HTTP `200`, a non-empty `<title>`, and expected page content markers, and that unknown paths return HTTP `404` with `dist/404.html`.
3. **Light + Dark Theme**: Verifies a theme toggle control exists inside `<header>` and that `.dark` or `[data-theme="dark"]` selectors exist in the built CSS output.
4. **No Committed Build Output**: Verifies `git ls-files` contains no files under `dist/`, `.astro/`, or `node_modules/`.
