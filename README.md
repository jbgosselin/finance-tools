# Finance Tools

A collection of client-side calculators for Canadian investors. No backend, no accounts, no data collected — all logic runs in the browser.

Built with SvelteKit + Svelte 5 + TypeScript. Fully prerendered static site via `adapter-static`.

## Tools

- **ETF Comparison** — compare ETF costs, dividends, and withholding tax impact across RRSP, TFSA, and non-registered accounts for Canadian and US-listed ETFs
- **Mortgage vs Investment** — compare interest saved by overpaying your mortgage against after-tax returns from investing the same amount; supports monthly, annual, and lump-sum overpayment modes with a year-by-year breakdown chart

## Setup

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # prerender static site to build/
npm run type-check # svelte-check, no emit
```
