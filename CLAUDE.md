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
- `src/App.vue` — root component / layout
- `src/components/` — page-level and reusable UI components
- `src/assets/` — static assets (CSS, images)
- `src/utils/` — pure financial calculation functions (no Vue dependencies)

## Tools

- **ETF Comparison** (`EtfComparisonPage.vue`) — compares ETF cost/dividend metrics; shows withholding tax impact for USD ETFs (RRSP vs non-registered/TFSA)

## Styling

- Plain CSS — no framework. All styles in `src/style.css`.
- Fonts: DM Mono + Instrument Serif, loaded via `<link>` in `index.html` (Google Fonts)
- CSS custom properties for theming: `--bg`, `--surface`, `--accent` (#c8f060 lime), etc.
- Per-component color theming via `--cc` CSS variable (e.g. per-ETF card colors)

## TypeScript

- All source files are `.ts` / `<script setup lang="ts">`. Shared types in `src/types/etf.ts`.
- Type check: `npx vue-tsc --build`
- JSON data imports (e.g. `etfDatabase.json`) infer `market` as `string` — cast with `as EtfDatabaseEntry` at usage sites
- `Market` enum (`CA` | `US`) defined in `src/types/etf.ts`

## Key Vue Patterns

- `defineModel()` (Vue 3.4+) for v-model in child components
- `crypto.randomUUID()` for stable `v-for` keys on dynamically added items
