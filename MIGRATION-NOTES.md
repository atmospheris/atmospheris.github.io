# Migration Notes: Vue 3 + vite-ssg → Astro 7 + Vite 8 + Vue Islands + Tailwind 4

**Issue:** [#31](https://github.com/atmospheris/atmospheris.github.io/issues/31)  
**Branch:** `kwkwan/issue31-migration`  
**Stack:** Astro `7.4.14` (static output) + Vite 8 + `@astrojs/vue` `7.1.6` + `@tailwindcss/vite` `4.3.5` + `@astrojs/sitemap` `3.7.7`

---

## 1. Old → New Structure Mapping

| Old (`vite-ssg`) | New (`Astro 7`) | Notes |
|---|---|---|
| `index.html`, `src/App.vue`, `src/main.js` | `src/layouts/BaseLayout.astro` | HTML shell, SEO meta tags, JSON-LD, reading progress, scroll animations, zero-FOUC theme init |
| `vite.config.js` | `astro.config.mjs` | Static output, `@astrojs/vue`, `@astrojs/sitemap`, `@tailwindcss/vite`, `@` & `atmospheris` Vite aliases |
| `src/router/index.js` | `src/pages/**` | File-based static Astro routing preserving every URL |
| `src/composables/useSeo.js` | `BaseLayout.astro` + `src/content.config.ts` | Per-page title, description, canonical URL, Open Graph, Twitter cards, JSON-LD |
| `src/composables/useScrollAnimation.js` & `useReadingProgress.js` | Inline script in `BaseLayout.astro` | Zero-dependency vanilla JS IntersectionObserver & scroll progress |
| `src/components/layout/TheHeader.vue` | `src/components/layout/TheHeader.vue` | Ported from `<router-link>` to `<a>` with `currentPath` prop |
| `src/components/layout/TheFooter.vue` | `src/components/layout/TheFooter.astro` | Static Astro component (zero client JS) |
| `src/views/HomeView.vue` | `src/pages/index.astro` + `src/content/pages/home.md` + `QuickCalculator.vue` | Static hero/cards/code in Astro; inline quick calculator extracted to Vue island |
| `src/views/CalculatorView.vue` | `src/pages/calculator/*.astro` + `src/components/calculator/CalculatorApp.vue` | Each calculator tab (`/calculator`, `/calculator/table`, `/calculator/charts`, `/calculator/explorer`, `/calculator/wind`) has its own static route & SEO metadata |
| `src/views/Iso2533View.vue` | `src/pages/iso-2533.astro` + `src/content/pages/iso-2533.md` | Pure static Astro template (zero client JS) |
| `src/views/Iso5878View.vue` | `src/pages/iso-5878.astro` + `src/content/pages/iso-5878.md` + `Iso5878Content.vue` | Interactive latitude zone SVG + wind calculator hydrated as Vue island |
| `src/views/SymbolsView.vue` | `src/pages/symbols.astro` + `src/content/pages/symbols.md` | Pure static Astro template (zero client JS) |
| `src/views/ReferencesView.vue` | `src/pages/references.astro` + `src/content/pages/references.md` | Pure static Astro template (zero client JS) |
| `src/views/AboutView.vue` | `src/pages/about.astro` + `src/content/pages/about.md` | Static Astro template using native `<details>` for pillar toggles |
| `src/views/ApiView.vue`, `ApiJsView.vue`, `ApiRubyView.vue` | `src/pages/api.astro`, `api/js.astro`, `api/ruby.astro` + `src/content/pages/api*.md` | Static Astro templates |
| `src/views/LibraryView.vue` | `src/pages/library.astro` + `src/content/pages/library.md` | Redirects to `/api` via `<meta http-equiv="refresh">` and `window.location.replace('/api')` |
| `src/views/NotFoundView.vue` | `src/pages/404.astro` | Emits `dist/404.html` natively via Astro |
| `src/styles/main.css` | `src/styles/global.css` | Tailwind CSS v4 (`@import "tailwindcss"`, `@theme`, `@custom-variant dark`) + preserved design tokens |
| `public/sitemap.xml` | `@astrojs/sitemap` | Auto-generates `dist/sitemap-index.xml` and `dist/sitemap-0.xml`; `public/robots.txt` updated |

---

## 2. Island Hydration Map

| Component | Directive | Rationale |
|---|---|---|
| `TheHeader.vue` | `client:load` | Immediately interactive across all pages for theme toggle, Standards dropdown, scroll state, and mobile navigation |
| `QuickCalculator.vue` | `client:visible` | Hydrates when scrolled into view on the homepage |
| `CalculatorApp.vue` (`CalculatorForm`, `CalculatorResults`, `CalculatorTable`, `CalculatorCharts`, `AtmosphereExplorer`, `WindCalculator`) | `client:visible` | Hydrates when visible on `/calculator` and `/calculator/{table,charts,explorer,wind}` |
| `Iso5878Content.vue` | `client:visible` | Hydrates interactive latitude zone explorer and wind calculator on `/iso-5878` |
| `TheFooter.astro`, `index.astro` prose/cards, `iso-2533.astro`, `symbols.astro`, `references.astro`, `about.astro`, `api*.astro`, `library.astro`, `404.astro` | None (0 KB JS) | Rendered purely to static HTML at build time |

---

## 3. Theming Approach

- **Tailwind CSS v4** is configured via `@tailwindcss/vite` in `astro.config.mjs` and imported in `src/styles/global.css` with:
  ```css
  @import "tailwindcss";
  @custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));
  ```
- Existing CSS custom properties (`:root` and `[data-theme="dark"]`) and base typography rules (wrapped in `@layer base`) are preserved in `src/styles/global.css` for 100% visual parity.
- **Zero-FOUC initialization:** An inline `<script is:inline>` in `BaseLayout.astro` `<head>` reads `localStorage.getItem('atmospheris-theme')` (falling back to `prefers-color-scheme: dark`) and sets `data-theme` on `<html>` before first paint.
- **Interactive toggle:** `src/composables/useTheme.js` continues to manage `data-theme` and `localStorage` persistence inside `TheHeader.vue`.

---

## 4. Routes & Redirects

All 15 existing routes are preserved 1:1 with static HTML output in `dist/` (no route changes or new redirects needed):

- `/` → `dist/index.html`
- `/calculator` → `dist/calculator/index.html`
- `/calculator/explorer` → `dist/calculator/explorer/index.html`
- `/calculator/wind` → `dist/calculator/wind/index.html`
- `/calculator/table` → `dist/calculator/table/index.html`
- `/calculator/charts` → `dist/calculator/charts/index.html`
- `/library` → `dist/library/index.html` (existing client/meta redirect to `/api`)
- `/api` → `dist/api/index.html`
- `/api/js` → `dist/api/js/index.html`
- `/api/ruby` → `dist/api/ruby/index.html`
- `/iso-2533` → `dist/iso-2533/index.html`
- `/iso-5878` → `dist/iso-5878/index.html`
- `/references` → `dist/references/index.html`
- `/symbols` → `dist/symbols/index.html`
- `/about` → `dist/about/index.html`
- `404` → `dist/404.html`

---

## 5. Follow-ups

- **`newsmlg2` emission** (out of scope for #31): Dated Markdown entries in `src/content/pages/*.md` now have typed `title`, `description`, `date`, and `canonicalPath` frontmatter ready to be consumed by a future `newsmlg2` feed/endpoint generator.
- **Gradual Tailwind utility adoption**: Page-specific `<style>` blocks and legacy utility classes in `global.css` / `calculator.css` can be incrementally replaced with Tailwind utility classes if desired.
