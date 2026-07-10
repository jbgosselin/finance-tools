<script lang="ts">
  import { Market } from '$lib/types/etf'
  import type { EtfResult } from '$lib/types/etf'

  let { results }: { results: EtfResult[] } = $props()

  const hasUSD = $derived(results.some(r => r.etf.market === Market.US))

  function fc(n: number) {
    return '$' + n.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  function fmtCAD(n: number) {
    return fc(n) + ' CAD'
  }

  function bestIdx(vals: number[], lowerBetter = false) {
    let best = vals[0], bi = 0
    vals.forEach((v, i) => { if (lowerBetter ? v < best : v > best) { best = v; bi = i } })
    return vals.every(v => v === best) ? -1 : bi
  }

  function cellColor(vals: number[], index: number, lowerBetter = false): string {
    const min = Math.min(...vals)
    const max = Math.max(...vals)
    if (min === max) return 'var(--green)'
    const t = lowerBetter
      ? (vals[index] - min) / (max - min)
      : (max - vals[index]) / (max - min)
    const stops = [[0x60, 0xf0, 0xa0], [0xf0, 0xe0, 0x60], [0xf0, 0xa0, 0x60], [0xf0, 0x60, 0x60]]
    const seg = Math.min(Math.floor(t * 3), 2)
    const st = t * 3 - seg
    const [r1, g1, b1] = stops[seg]
    const [r2, g2, b2] = stops[seg + 1]
    const r = Math.round(r1 + (r2 - r1) * st)
    const g = Math.round(g1 + (g2 - g1) * st)
    const b = Math.round(b1 + (b2 - b1) * st)
    return `rgb(${r},${g},${b})`
  }

  const rows = $derived(
    results.map(r => {
      const gross = r.metrics.rrsp.grossDividend
      const cost = r.metrics.rrsp.cost
      const withheld = r.metrics.nonRegistered.withholdingTax
      return {
        etf: r.etf,
        color: r.color,
        gross,
        cost,
        withheld,
        netDivRrsp: gross,
        netDivNonReg: gross - withheld,
        netRrsp: r.metrics.rrsp.netBenefit,
        netNonReg: r.metrics.nonRegistered.netBenefit,
      }
    })
  )
</script>

<!-- Per-ETF result cards -->
<div class="result-cards">
  {#each rows as row (row.etf.id)}
    <div class="result-card">
      <div class="result-header">
        <div class="result-ticker" style="color: {row.color}">
          {row.etf.ticker || '—'}
        </div>
        <div class="result-badge">{row.etf.market === Market.US ? '🇺🇸' : '🇨🇦'}</div>
      </div>

      <div class="result-rows">
        <div class="rrow sec"><span class="lbl">Annual Cost</span></div>
        <div class="rrow">
          <span class="lbl">MER / yr</span>
          <span class="val neg">−{fmtCAD(row.cost)}</span>
        </div>

        <div class="rrow sec"><span class="lbl">Dividends</span></div>
        <div class="rrow">
          <span class="lbl">Gross dividends</span>
          <span class="val pos">+{fmtCAD(row.gross)}</span>
        </div>

        {#if row.etf.market === Market.US}
          <div class="wh-block">
            <div class="wh-title">Withholding Tax (USD ETF)</div>
            <div class="wh-row"><span class="wl">Rate</span><span class="wv">15% (CA–US treaty)</span></div>
            <div class="wh-row bad"><span class="wl">Withheld (non-reg/TFSA)</span><span class="wv">−{fmtCAD(row.withheld)}</span></div>
            <div class="wh-row good"><span class="wl">Net div. RRSP</span><span class="wv">+{fmtCAD(row.netDivRrsp)}</span></div>
            <div class="wh-row bad"><span class="wl">Net div. non-reg/TFSA</span><span class="wv">+{fmtCAD(row.netDivNonReg)}</span></div>
          </div>

          <div class="rrow sec"><span class="lbl">Net (Div − MER)</span></div>
          <div class="rrow">
            <span class="lbl">RRSP</span>
            <span class="val" class:pos={row.netRrsp >= 0} class:neg={row.netRrsp < 0}>
              {row.netRrsp >= 0 ? '+' : ''}{fmtCAD(row.netRrsp)}
            </span>
          </div>
          <div class="rrow">
            <span class="lbl">Non-reg / TFSA</span>
            <span class="val" class:pos={row.netNonReg >= 0} class:neg={row.netNonReg < 0}>
              {row.netNonReg >= 0 ? '+' : ''}{fmtCAD(row.netNonReg)}
            </span>
          </div>
        {:else}
          <div class="rrow sec"><span class="lbl">Net (Div − MER)</span></div>
          <div class="rrow">
            <span class="lbl">Net return</span>
            <span class="val" class:pos={row.netRrsp >= 0} class:neg={row.netRrsp < 0}>
              {row.netRrsp >= 0 ? '+' : ''}{fmtCAD(row.netRrsp)}
            </span>
          </div>
        {/if}
      </div>
    </div>
  {/each}
</div>

<!-- Side-by-side comparison table -->
<div class="comp-wrap">
  <h2>Side-by-side <em>Comparison</em></h2>
  <table class="comp-table">
    <thead>
      <tr>
        <th>Metric</th>
        {#each rows as row (row.etf.id)}
          <th class="etf-head" style="color: {row.color}">
            {row.etf.ticker || '—'}<br>
            <span style="color: var(--muted); font-size: 8px">{row.etf.market === Market.US ? '🇺🇸' : '🇨🇦'}</span>
          </th>
        {/each}
      </tr>
    </thead>
    <tbody>
      <!-- Cost -->
      <tr class="section-row"><td colspan={rows.length + 1}>Cost</td></tr>
      <tr>
        <td class="metric">MER cost / yr</td>
        {#each rows as row, i (row.etf.id)}
          <td
            class="val-cell"
            class:best-cell={bestIdx(rows.map(r => r.cost), true) === i}
            style="color: {cellColor(rows.map(r => r.cost), i, true)}"
          >
            {#if bestIdx(rows.map(r => r.cost), true) === i}
              <span class="best-badge">{fc(row.cost)}</span>
            {:else}
              {fc(row.cost)}
            {/if}
          </td>
        {/each}
      </tr>

      <!-- Dividends -->
      <tr class="section-row"><td colspan={rows.length + 1}>Dividends</td></tr>
      <tr>
        <td class="metric">Gross dividends</td>
        {#each rows as row, i (row.etf.id)}
          <td
            class="val-cell"
            style="color: {cellColor(rows.map(r => r.gross), i, false)}"
          >
            {#if bestIdx(rows.map(r => r.gross)) === i}
              <span class="best-badge">{fc(row.gross)}</span>
            {:else}
              {fc(row.gross)}
            {/if}
          </td>
        {/each}
      </tr>

      <!-- Withholding (only if any USD) -->
      {#if hasUSD}
        <tr class="section-row"><td colspan={rows.length + 1}>Withholding Tax</td></tr>
        <tr>
          <td class="metric">Tax withheld (non-reg/TFSA)</td>
          {#each rows as row (row.etf.id)}
            <td class="val-cell" class:na={row.etf.market !== Market.US} class:info={row.etf.market === Market.US}>
              {#if row.etf.market !== Market.US}—{:else}{fc(row.withheld)}{/if}
            </td>
          {/each}
        </tr>
        <tr>
          <td class="metric">Net div. in RRSP</td>
          {#each rows as row, i (row.etf.id)}
            <td
              class="val-cell"
              style="color: {cellColor(rows.map(r => r.netDivRrsp), i, false)}"
            >
              {#if bestIdx(rows.map(r => r.netDivRrsp)) === i}
                <span class="best-badge">{fc(row.netDivRrsp)}</span>
              {:else}
                {fc(row.netDivRrsp)}
              {/if}
            </td>
          {/each}
        </tr>
        <tr>
          <td class="metric">Net div. non-reg/TFSA</td>
          {#each rows as row, i (row.etf.id)}
            <td
              class="val-cell"
              style="color: {cellColor(rows.map(r => r.netDivNonReg), i, false)}"
            >
              {#if bestIdx(rows.map(r => r.netDivNonReg)) === i}
                <span class="best-badge">{fc(row.netDivNonReg)}</span>
              {:else}
                {fc(row.netDivNonReg)}
              {/if}
            </td>
          {/each}
        </tr>
      {/if}

      <!-- Net Return -->
      <tr class="section-row"><td colspan={rows.length + 1}>Net Return (Div − MER)</td></tr>
      <tr>
        <td class="metric">Net in RRSP</td>
        {#each rows as row, i (row.etf.id)}
          <td
            class="val-cell"
            style="color: {cellColor(rows.map(r => r.netRrsp), i, false)}"
          >
            {#if bestIdx(rows.map(r => r.netRrsp)) === i}
              <span class="best-badge">{fc(row.netRrsp)}</span>
            {:else}
              {fc(row.netRrsp)}
            {/if}
          </td>
        {/each}
      </tr>
      {#if hasUSD}
        <tr>
          <td class="metric">Net non-reg/TFSA</td>
          {#each rows as row, i (row.etf.id)}
            <td
              class="val-cell"
              style="color: {cellColor(rows.map(r => r.netNonReg), i, false)}"
            >
              {#if bestIdx(rows.map(r => r.netNonReg)) === i}
                <span class="best-badge">{fc(row.netNonReg)}</span>
              {:else}
                {fc(row.netNonReg)}
              {/if}
            </td>
          {/each}
        </tr>
      {/if}
    </tbody>
  </table>
</div>

<!-- Disclaimer -->
<div class="disclaimer">
  <strong>Notes:</strong> USD-listed ETFs held in non-registered or TFSA accounts are subject to a 15% U.S. withholding tax on dividends under the Canada–US tax treaty. Held inside an RRSP, this withholding is waived (treaty exemption). CAD-listed ETFs (e.g. XEQT, ZSP) have withholding already netted by the fund. All amounts in CAD. Tool is for estimation only — consult a financial advisor for personalized tax advice.
</div>
