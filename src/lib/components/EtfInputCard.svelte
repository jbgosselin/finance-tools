<script lang="ts">
  import { Market } from '$lib/types/etf'
  import type { Etf } from '$lib/types/etf'

  let {
    etf = $bindable(),
    index,
    color,
    removable,
    onremove,
  }: {
    etf: Etf
    index: number
    color: string
    removable: boolean
    onremove: () => void
  } = $props()

  let focused = $state(false)

  function setMarket(market: Market) {
    etf = { ...etf, market }
  }

  function onTickerInput(e: Event) {
    const t = e.target as HTMLInputElement
    etf = { ...etf, ticker: t.value.toUpperCase() }
    t.value = etf.ticker
  }
</script>

<div class="etf-card" class:focused style="--cc: {color}">
  <div class="card-top">
    <div class="card-index">{index}</div>
    <button
      class="remove-btn"
      disabled={!removable}
      onclick={onremove}
    >✕</button>
  </div>

  <div class="field">
    <label>Ticker</label>
    <input
      type="text"
      placeholder="e.g. XEQT"
      value={etf.ticker}
      maxlength="10"
      oninput={onTickerInput}
      onfocus={() => (focused = true)}
      onblur={() => (focused = false)}
    />
  </div>

  <div class="cur-toggle" style="--cc: {color}">
    <button class:active={etf.market === Market.CA} onclick={() => setMarket(Market.CA)}>🇨🇦 CA</button>
    <button class:active={etf.market === Market.US} onclick={() => setMarket(Market.US)}>🇺🇸 US</button>
  </div>

  <div class="row-2">
    <div class="field">
      <label>Yield (%)</label>
      <input
        type="number"
        placeholder="2.50"
        min="0"
        step="0.01"
        bind:value={etf.dividendYield}
        onfocus={() => (focused = true)}
        onblur={() => (focused = false)}
      />
    </div>
    <div class="field">
      <label>MER (%)</label>
      <input
        type="number"
        placeholder="0.20"
        min="0"
        step="0.01"
        bind:value={etf.expenseRatio}
        onfocus={() => (focused = true)}
        onblur={() => (focused = false)}
      />
    </div>
  </div>
</div>
