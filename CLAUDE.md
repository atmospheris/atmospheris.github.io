# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Atmospheris is the website for [www.atmospheris.org](https://www.atmospheris.org) — a reference implementation of the ISO 2533 Standard Atmosphere model. The site provides an interactive calculator, 3D atmosphere explorer, property tables, charts, and documentation for the companion Ruby gem and TypeScript library.

## Commands

```bash
npm run dev        # Astro dev server (http://localhost:4321)
npm run build      # Static Astro build to dist/ (includes 404.html + sitemap-index.xml)
npm run preview    # Preview production build locally
npm run deploy     # Build + write CNAME for GitHub Pages
```

Acceptance tests live in `tests/acceptance/` (run `node tests/acceptance/run.mjs`; zero-dependency, runs `npm run build` first unless `SKIP_BUILD=1`). The core computation library lives in a separate repo (`atmospheris-js`).

## Architecture

**Stack:** Astro 7 (static output) + Vite 8 + Vue 3 islands (`@astrojs/vue`) + Tailwind CSS 4 (`@tailwindcss/vite`) + GitHub Pages

**SSG & Islands:** Static prose and reference pages are `.astro` templates backed by dated Markdown in `src/content/pages/` (configured in `src/content.config.ts`). Interactive UI components are Vue 3 islands hydrated with `client:load` (`TheHeader`) or `client:visible` (`QuickCalculator`, `CalculatorApp`, `Iso5878Content`).

**Local library dependency:** The `atmospheris` package is a `file:` link to `../atmospheris-js` (the sibling repo). In CI, the deploy workflow checks out `atmospheris/atmospheris-js` into `vendor/`, builds it, and passes `ATMOSPHERIS_PATH` env var to `astro.config.mjs`. Locally you need the `atmospheris-js` repo cloned as a sibling directory with its dist built.

**Key directories:**
- `src/pages/` — Astro file-based routes (`/`, `/calculator/*`, `/api/*`, `/iso-2533`, `/iso-5878`, `/symbols`, `/references`, `/about`, `/library`, `404.astro`)
- `src/content/pages/` — Dated Markdown content collection entries with typed Zod frontmatter (`title`, `description`, `date`, `canonicalPath`, `schemaType`)
- `src/layouts/` — `BaseLayout.astro` (HTML shell, SEO meta tags, JSON-LD, zero-FOUC theme init, reading progress, scroll animations)
- `src/components/calculator/` — Vue islands: `CalculatorApp`, `QuickCalculator`, `CalculatorForm`, `CalculatorResults`, `AtmosphereExplorer` (Three.js 3D scene), `CalculatorTable`, `CalculatorCharts` (Chart.js), `WindCalculator`, `Iso5878Content`
- `src/components/layout/` — `TheHeader.vue` (Vue island) and `TheFooter.astro` (static Astro)
- `src/composables/` — `useTheme.js` (theme state shared with Vue islands)
- `src/utils/` — `seoHelpers.js` (JSON-LD structured data schemas)
- `src/styles/` — `global.css` (Tailwind 4 `@import "tailwindcss"`, `@custom-variant dark`, `@theme`, and design system tokens) and `calculator.css`

**Theming:** CSS custom properties in `src/styles/global.css` with `[data-theme="dark"]` override block and Tailwind `@custom-variant dark`. Dark/light theme is initialized inline in `BaseLayout.astro` before first paint via `localStorage` (`atmospheris-theme`) and `prefers-color-scheme`, and toggled via `useTheme.js` in `TheHeader.vue`.

**SEO & Sitemap:** `BaseLayout.astro` sets title, description, canonical URL, Open Graph, Twitter cards, and JSON-LD schemas. `@astrojs/sitemap` generates `dist/sitemap-index.xml` and `dist/sitemap-0.xml` at build time.

## Deployment

GitHub Actions workflow (`.github/workflows/deploy.yml`) builds both `atmospheris-js` and the site, writes `dist/CNAME`, and deploys to GitHub Pages. Pushes to `main` trigger automatic deployment. The site domain is `www.atmospheris.org`.
