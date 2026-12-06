# ssal-tools site

Static site for game-economy calculators and per-game info pages, deployed on Cloudflare Pages.

- `site/` — static HTML/CSS/JS (no framework), charts with uPlot (MIT, see `site/assets/vendor/uPlot.LICENSE.txt`)
- `functions/api/calc.js` — Pages Function for the calculator API
- `site/data/*.json` — public reference data rendered by the pages

Run locally with any static server, e.g. `npx wrangler pages dev site`.
