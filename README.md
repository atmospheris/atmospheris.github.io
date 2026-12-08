# atmospheris.github.io

The official website for [Atmospheris](https://github.com/atmospheris/atmospheris) — the reference implementation of the ISO 2533 Standard Atmosphere model.

Published at **[www.atmospheris.org](https://www.atmospheris.org)**.

## What's Here

- **Interactive calculator** — compute 20+ atmospheric properties at any altitude from −2,000 m to 80,000 m
- **3D Atmosphere Explorer** — interactive Three.js visualization of atmosphere layers and particles
- **2D Charts** — Chart.js graphs of temperature, pressure, density, and speed of sound vs. altitude
- **Table Generator** — generate custom atmosphere tables with CSV export
- **Wind Calculator** — Rice distribution wind modeling per ISO 5878
- **Library documentation** — API reference for the Ruby gem and TypeScript/JavaScript package
- **ISO 2533 & ISO 5878 references** — constants, temperature layers, calculation formulas
- **Symbols & References** — complete symbol definitions and bibliography
- **Dark/light theme** with responsive mobile layout

## Tech Stack

- [Astro 7](https://astro.build/) (static output) + Vite 8
- [Vue 3](https://vuejs.org/) islands via `@astrojs/vue`
- [Tailwind CSS 4](https://tailwindcss.com/) via `@tailwindcss/vite`
- [Three.js](https://threejs.org/) — 3D atmosphere visualization
- [Chart.js](https://www.chartjs.org/) — 2D scientific graphs
- [atmospheris](https://www.npmjs.com/package/atmospheris) — TypeScript ISA calculation library

## Development

```bash
npm install
npm run dev       # start dev server at http://localhost:4321
npm run build     # build static site to dist/
npm run preview   # preview production build
```

### Prerequisites

The site depends on the `atmospheris` TypeScript library located at `../atmospheris-js` (or configured via `ATMOSPHERIS_PATH`). Make sure it's built first:

```bash
cd ../atmospheris-js
npm install
npm run build
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Homepage — hero, quick calculator island, standards, features |
| `/calculator` | Interactive calculator (Properties, Table, Charts, 3D Explorer, Wind) |
| `/calculator/table` | Custom atmospheric property table generator |
| `/calculator/charts` | 2D atmospheric profile charts |
| `/calculator/explorer` | 3D atmosphere explorer |
| `/calculator/wind` | ISO 5878 wind distribution calculator |
| `/api` | Library documentation overview |
| `/api/js` | TypeScript / JavaScript API reference |
| `/api/ruby` | Ruby gem API reference |
| `/iso-2533` | ISO 2533 Standard Atmosphere reference — constants, layers, formulas |
| `/iso-5878` | ISO 5878 Reference Atmospheres for Aerospace Use |
| `/symbols` | Math symbols, variables, and formulas |
| `/references` | Bibliography and standards family comparison |
| `/about` | About Atmospheris and Ribose |

## Deployment

Deployed to GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`).

The workflow:
1. Checks out this repo and `atmospheris/atmospheris-js`
2. Builds the JS library (`npm run build` in `vendor/atmospheris-js`)
3. Installs website dependencies and builds the static site (`astro build`)
4. Writes `dist/CNAME` (`www.atmospheris.org`) and deploys to GitHub Pages

## License

BSD-2-Clause — Ribose Inc.
