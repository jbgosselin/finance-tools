# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A Vue 3 + Vite single-page application with finance-related tools. No backend — all logic runs client-side.

## Commands

```bash
npm install         # install dependencies
npm run dev         # start dev server (http://localhost:5173)
npm run build       # production build (type-checks then bundles)
npm run preview     # preview production build
npm run type-check  # vue-tsc --build, no emit
```

## Architecture

- **Framework**: Vue 3 with Composition API (`<script setup>`)
- **Build tool**: Vite 7
- **Key deps**: `vue-router` (client-side routing), `chart.js` (line charts in Mortgage tool)
- `src/App.vue` — root component / nav shell
- `src/router.ts` — vue-router config; lazy-loads each page component
- `src/components/` — page-level and reusable UI components
- `src/assets/` — static assets (CSS, images)
- `src/data/` — ETF database (`etfDatabase.json` raw data; `etfDatabase.ts` typed wrapper)
- `src/types/` — shared interfaces (`etf.ts`, `mortgage.ts`)
- `src/utils/` — pure financial calculation functions (no Vue dependencies)

## Tools

- **ETF Comparison** (`EtfComparisonPage.vue`) — compares ETF cost/dividend metrics; shows withholding tax impact for USD ETFs (RRSP vs non-registered/TFSA)
- **Mortgage vs Investment** (`MortgageVsInvestmentPage.vue`) — compares interest saved by overpaying a mortgage against after-tax investment returns; supports monthly, annual, and lump-sum overpayment modes; renders a Chart.js line chart and a month-by-month breakdown table

## Styling

- Plain CSS — no framework. All styles in `src/style.css`.
- Fonts: DM Mono + Instrument Serif, loaded via `<link>` in `index.html` (Google Fonts)
- CSS custom properties for theming: `--bg`, `--surface`, `--accent` (#c8f060 lime), etc.
- Per-component color theming via `--cc` CSS variable (e.g. per-ETF card colors)

## TypeScript

- All source files are `.ts` / `<script setup lang="ts">`. Shared types in `src/types/etf.ts` and `src/types/mortgage.ts`.
- Type check: `npx vue-tsc --build`
- ETF data lives in `etfDatabase.json` (compact array format `[ticker, market, dividendYield, expenseRatio][]`). `etfDatabase.ts` parses and re-maps it to `EtfDatabaseEntry[]` — import from `etfDatabase.ts`, not directly from the JSON.
- `Market` enum (`CA` | `US`) defined in `src/types/etf.ts`

## Key Vue Patterns

- `defineModel()` (Vue 3.4+) for v-model in child components
- `crypto.randomUUID()` for stable `v-for` keys on dynamically added items
