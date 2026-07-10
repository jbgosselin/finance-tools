<script lang="ts">
  import EtfInputCard from '$lib/components/EtfInputCard.svelte'
  import EtfSearchPicker from '$lib/components/EtfSearchPicker.svelte'
  import ComparisonTable from '$lib/components/ComparisonTable.svelte'
  import { calculateEtfMetrics } from '$lib/utils/etfCalculations'
  import { Market } from '$lib/types/etf'
  import type { Etf, EtfDatabaseEntry } from '$lib/types/etf'
  import etfDatabase from '$lib/data/etfDatabase'

  const COLORS = ['#c8f060', '#60c8f0', '#f0a060', '#c060f0', '#60f0c8', '#f06090', '#f0e060', '#a060f0']

  let investmentAmount = $state(10000)

  function newEtf(): Etf {
    return { id: crypto.randomUUID(), ticker: '', dividendYield: 0, expenseRatio: 0, market: Market.CA }
  }

  function etfFromDatabase(ticker: string): Etf {
    const entry = etfDatabase.find(e => e.ticker === ticker)!
    return { id: crypto.randomUUID(), ...entry }
  }

  let etfs = $state<Etf[]>([
    etfFromDatabase('VFV'),
    etfFromDatabase('VOO'),
  ])

  function addEtf() {
    etfs.push(newEtf())
  }

  function addFromDatabase(data: EtfDatabaseEntry) {
    etfs.push({ id: crypto.randomUUID(), ticker: data.ticker, dividendYield: data.dividendYield, expenseRatio: data.expenseRatio, market: data.market })
  }

  function removeEtf(id: string) {
    etfs = etfs.filter(e => e.id !== id)
  }

  const results = $derived(
    etfs.map((etf, idx) => ({
      etf,
      color: COLORS[idx % COLORS.length],
      metrics: calculateEtfMetrics(etf, investmentAmount || 0),
    }))
  )
</script>

<svelte:head>
  <title>ETF Comparison — Finance Tools</title>
</svelte:head>

<header class="page-header">
  <h1>🍁 Canadian ETF Cost &amp;<br><em>Dividend</em> Analyzer</h1>
  <p>Choosing between a CAN-listed ETF and its US-listed equivalent isn't just about MER — withholding tax on dividends can quietly erode returns depending on your account type. This tool helps you compare the real after-tax cost of Canadian ETFs side by side, factoring in the 15% U.S. withholding tax that applies in non-registered and TFSA accounts but is waived in an RRSP.</p>
</header>

<div class="wrap">
  <div class="invest-bar">
    <label>Amount Invested (CAD)</label>
    <input
      type="number"
      bind:value={investmentAmount}
      placeholder="e.g. 10000"
      min="0"
      step="100"
    />
    <EtfSearchPicker
      class="invest-bar-picker"
      onselect={addFromDatabase}
      onaddblank={addEtf}
    />
  </div>

  <div class="etf-grid">
    {#each etfs as etf, idx (etf.id)}
      <EtfInputCard
        bind:etf={etfs[idx]}
        index={idx + 1}
        color={COLORS[idx % COLORS.length]}
        removable={true}
        onremove={() => removeEtf(etf.id)}
      />
    {/each}
  </div>

  <div class="results-section">
    <ComparisonTable {results} />
  </div>
</div>
