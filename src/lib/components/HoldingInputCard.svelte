<script lang="ts">
  import type { Holding } from '$lib/types/allocation'

  let {
    holding = $bindable(),
    index,
    color,
    removable,
    onremove,
  }: {
    holding: Holding
    index: number
    color: string
    removable: boolean
    onremove: () => void
  } = $props()

  let focused = $state(false)

  function onTickerInput(e: Event) {
    const t = e.target as HTMLInputElement
    holding = { ...holding, ticker: t.value.toUpperCase() }
    t.value = holding.ticker
  }

  function setPreference(prefersRrsp: boolean) {
    holding = { ...holding, prefersRrsp }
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
      value={holding.ticker}
      maxlength="10"
      oninput={onTickerInput}
      onfocus={() => (focused = true)}
      onblur={() => (focused = false)}
    />
  </div>

  <div class="field">
    <label>% of Total Investment</label>
    <input
      type="number"
      placeholder="25"
      min="0"
      max="100"
      step="1"
      bind:value={holding.pct}
      onfocus={() => (focused = true)}
      onblur={() => (focused = false)}
    />
  </div>

  <div class="cur-toggle" style="--cc: {color}">
    <button class:active={!holding.prefersRrsp} onclick={() => setPreference(false)}>No Pref.</button>
    <button class:active={holding.prefersRrsp} onclick={() => setPreference(true)}>Prefer RRSP</button>
  </div>
</div>
