# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A SvelteKit static site with finance-related tools. No backend — all logic runs client-side. Built with `adapter-static` for fully prerendered HTML output.

## Commands

```bash
npm install         # install dependencies
npm run dev         # start dev server (http://localhost:5173)
npm run build       # production build + static prerender
npm run preview     # preview production build
npm run type-check  # svelte-kit sync + svelte-check
```

## Architecture

- **Framework**: SvelteKit with Svelte 5 (runes)
- **Build tool**: Vite 7 + `@sveltejs/adapter-static` (outputs to `build/`)
- **Key deps**: `chart.js` (line charts in Mortgage tool)
- `src/routes/+layout.svelte` — nav shell; imports global CSS
- `src/routes/+layout.ts` — sets `export const prerender = true` for all routes
- `src/routes/+page.svelte` — home page
- `src/routes/etf-comparison/+page.svelte` — ETF tool page
- `src/routes/mortgage-vs-investment/+page.svelte` — Mortgage tool page
- `src/routes/account-allocation/+page.svelte` — Account Allocation tool page
- `src/lib/components/` — reusable Svelte components
- `src/lib/data/` — ETF database (`etfDatabase.json` raw data; `etfDatabase.ts` typed wrapper)
- `src/lib/types/` — shared interfaces (`etf.ts`, `mortgage.ts`)
- `src/lib/utils/` — pure financial calculation functions (no Svelte dependencies)
- `src/app.html` — HTML shell (Google Fonts loaded here)
- `src/app.css` — global styles
- `static/` — static assets (favicon)

## Tools

- **ETF Comparison** (`src/routes/etf-comparison/+page.svelte`) — compares ETF cost/dividend metrics; shows withholding tax impact for USD ETFs (RRSP vs non-registered/TFSA)
- **Mortgage vs Investment** (`src/routes/mortgage-vs-investment/+page.svelte`) — compares interest saved by overpaying a mortgage against after-tax investment returns; supports monthly, annual, and lump-sum overpayment modes; renders a Chart.js line chart and a month-by-month breakdown table
- **Account Allocation** (`src/routes/account-allocation/+page.svelte`) — user defines any number of named accounts (balance + RRSP checkbox) and tickers (target % + RRSP preference); fills RRSP room with RRSP-preferred tickers first (in entry order), then remaining tickers, then spreads each bucket's total across its accounts proportional to balance; a simple rule-based split, not a tax optimizer

## Styling

- Plain CSS — no framework. All styles in `src/app.css`.
- Fonts: DM Mono + Instrument Serif, loaded via `<link>` in `src/app.html` (Google Fonts)
- CSS custom properties for theming: `--bg`, `--surface`, `--accent` (#c8f060 lime), etc.
- Per-component color theming via `--cc` CSS variable (e.g. per-ETF card colors)

## TypeScript

- All source files are `.ts` / `<script lang="ts">`. Shared types in `src/lib/types/etf.ts` and `src/lib/types/mortgage.ts`.
- Type check: `npm run type-check` (runs `svelte-kit sync && svelte-check`)
- ETF data lives in `etfDatabase.json` (compact array format `[ticker, market, dividendYield, expenseRatio][]`). `etfDatabase.ts` parses and re-maps it to `EtfDatabaseEntry[]` — import from `$lib/data/etfDatabase`, not directly from the JSON.
- `Market` enum (`CA` | `US`) defined in `src/lib/types/etf.ts`

## Key Svelte 5 Patterns

- `$state()` for reactive state, `$derived()` / `$derived.by()` for computed values, `$effect()` for side effects
- `$bindable()` prop for two-way binding in child components (replaces Vue's `defineModel`)
- Callback props (`onremove`, `onselect`) instead of emits
- `onMount(() => { ...; return cleanup })` for browser-only setup/teardown — the return cleanup runs client-side only, safe for SSR
- `crypto.randomUUID()` for stable `{#each}` keys on dynamically added items
