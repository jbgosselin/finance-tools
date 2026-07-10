<script lang="ts">
  import { onMount } from 'svelte'
  import etfDatabase from '$lib/data/etfDatabase'
  import type { EtfDatabaseEntry } from '$lib/types/etf'

  let {
    onselect,
    onaddblank,
    class: className = '',
  }: {
    onselect: (data: EtfDatabaseEntry) => void
    onaddblank: () => void
    class?: string
  } = $props()

  let query = $state('')
  let isOpen = $state(false)
  let inputEl = $state<HTMLInputElement | null>(null)
  let wrapEl = $state<HTMLElement | null>(null)

  const filtered = $derived(
    query.trim()
      ? etfDatabase.filter(e => e.ticker.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 50)
      : []
  )

  function open() {
    isOpen = true
  }

  function select(etf: EtfDatabaseEntry) {
    onselect(etf)
    query = ''
    inputEl?.focus()
  }

  function addBlank() {
    onaddblank()
    query = ''
    isOpen = false
  }

  function onClickOutside(e: MouseEvent) {
    if (wrapEl && !wrapEl.contains(e.target as Node)) {
      isOpen = false
    }
  }

  function onEscape(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      isOpen = false
      inputEl?.blur()
    }
  }

  onMount(() => {
    document.addEventListener('mousedown', onClickOutside)
    document.addEventListener('keydown', onEscape)
    return () => {
      document.removeEventListener('mousedown', onClickOutside)
      document.removeEventListener('keydown', onEscape)
    }
  })
</script>

<div class="etf-picker {className}" bind:this={wrapEl}>
  <input
    bind:this={inputEl}
    class="etf-picker-input"
    type="text"
    placeholder="+ Search ETF or add blank..."
    bind:value={query}
    onfocus={open}
    oninput={open}
    autocomplete="off"
    spellcheck="false"
  />
  {#if isOpen}
    <div class="etf-picker-dropdown">
      {#each filtered as etf (etf.ticker)}
        <div
          class="etf-picker-item"
          onmousedown={(e) => { e.preventDefault(); select(etf) }}
        >
          <span class="pi-ticker">{etf.ticker}</span>
          <span class="pi-badge">{etf.market === 'US' ? '🇺🇸 US' : '🇨🇦 CA'}</span>
          <span class="pi-meta">{etf.dividendYield.toFixed(2)}% yield</span>
          <span class="pi-meta">{etf.expenseRatio.toFixed(2)}% MER</span>
        </div>
      {/each}
      {#if filtered.length === 0 && query.trim()}
        <div class="etf-picker-empty">No matches</div>
      {/if}
      <div class="etf-picker-blank" onmousedown={(e) => { e.preventDefault(); addBlank() }}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Add blank ETF
      </div>
    </div>
  {/if}
</div>
