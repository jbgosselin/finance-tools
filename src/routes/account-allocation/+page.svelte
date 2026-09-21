<script lang="ts">
  import { onMount } from 'svelte'
  import AccountInputCard from '$lib/components/AccountInputCard.svelte'
  import HoldingInputCard from '$lib/components/HoldingInputCard.svelte'
  import { calculateAllocation } from '$lib/utils/accountAllocation'
  import { loadJSON, saveJSON } from '$lib/utils/localStorage'
  import type { Account, Holding } from '$lib/types/allocation'

  const COLORS = ['#c8f060', '#60c8f0', '#f0a060', '#c060f0', '#60f0c8', '#f06090', '#f0e060', '#a060f0']
  const ACCOUNTS_KEY = 'finance-tools:account-allocation:accounts'
  const HOLDINGS_KEY = 'finance-tools:account-allocation:holdings'

  function newAccount(): Account {
    return { id: crypto.randomUUID(), name: '', amount: 0, isRrsp: false }
  }

  let accounts = $state<Account[]>([
    { id: crypto.randomUUID(), name: 'RRSP', amount: 20000, isRrsp: true },
    { id: crypto.randomUUID(), name: 'TFSA', amount: 15000, isRrsp: false },
    { id: crypto.randomUUID(), name: 'Non-Registered', amount: 15000, isRrsp: false },
  ])

  function addAccount() {
    accounts.push(newAccount())
  }

  function removeAccount(id: string) {
    accounts = accounts.filter(a => a.id !== id)
  }

  function newHolding(): Holding {
    return { id: crypto.randomUUID(), ticker: '', pct: 0, prefersRrsp: false }
  }

  let holdings = $state<Holding[]>([
    { id: crypto.randomUUID(), ticker: 'VFV', pct: 60, prefersRrsp: true },
    { id: crypto.randomUUID(), ticker: 'XEQT', pct: 40, prefersRrsp: false },
  ])

  function addHolding() {
    holdings.push(newHolding())
  }

  function removeHolding(id: string) {
    holdings = holdings.filter(h => h.id !== id)
  }

  let loaded = $state(false)

  onMount(() => {
    accounts = loadJSON(ACCOUNTS_KEY, accounts)
    holdings = loadJSON(HOLDINGS_KEY, holdings)
    loaded = true
  })

  $effect(() => {
    if (!loaded) return
    saveJSON(ACCOUNTS_KEY, accounts)
  })

  $effect(() => {
    if (!loaded) return
    saveJSON(HOLDINGS_KEY, holdings)
  })

  const result = $derived.by(() => calculateAllocation(accounts, holdings))

  function colorFor(id: string): string {
    const idx = holdings.findIndex(h => h.id === id)
    return COLORS[idx % COLORS.length]
  }

  function fmt(n: number): string {
    return '$' + (n || 0).toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  function fmtPct(n: number): string {
    return (n || 0).toFixed(1) + '%'
  }
</script>

<svelte:head>
  <title>Account Allocation — Finance Tools</title>
</svelte:head>

<header class="page-header">
  <h1>Split your <em>holdings</em><br>across accounts</h1>
  <p>List your accounts (name, balance, and whether it's an RRSP), then set a target % per ticker and flag which ones you'd rather hold in an RRSP. This tool fills RRSP room with those first, then spreads the rest across your other accounts — a simple rule, not a tax optimizer.</p>
</header>

<div class="wrap">
  <div class="mi-label" style="margin-bottom: 14px;">Accounts</div>
  <div class="etf-grid">
    {#each accounts as account, idx (account.id)}
      <AccountInputCard
        bind:account={accounts[idx]}
        index={idx + 1}
        color={COLORS[idx % COLORS.length]}
        removable={accounts.length > 1}
        onremove={() => removeAccount(account.id)}
      />
    {/each}
  </div>
  <button class="add-btn" onclick={addAccount}>+ Add Account</button>

  <div class="sc-sub alloc-total">
    Total investable: {fmt(result.totalAmount)} — RRSP: {fmt(result.rrspBudget)} — Other: {fmt(result.restBudget)}
  </div>

  <div class="mi-label" style="margin-bottom: 14px;">Tickers</div>
  <div class="etf-grid">
    {#each holdings as holding, idx (holding.id)}
      <HoldingInputCard
        bind:holding={holdings[idx]}
        index={idx + 1}
        color={COLORS[idx % COLORS.length]}
        removable={holdings.length > 1}
        onremove={() => removeHolding(holding.id)}
      />
    {/each}
  </div>

  <button class="add-btn" onclick={addHolding}>+ Add Ticker</button>

  <div class="sc-sub alloc-total" class:neg={Math.abs(result.pctSum - 100) > 0.5}>
    Total allocation entered: {fmtPct(result.pctSum)}
    {#if Math.abs(result.pctSum - 100) > 0.5}
      — normalized automatically to 100% of your total investable amount
    {/if}
  </div>

  <div class="results-section">
    <div class="summary-cards">
      <div class="summary-card">
        <div class="sc-label">To RRSP</div>
        <div class="sc-value" style="color: var(--green)">{fmt(result.totalRrspAllocated)}</div>
        <div class="sc-sub">Room available: {fmt(result.rrspBudget)}</div>
      </div>
      <div class="summary-card">
        <div class="sc-label">To Other Accounts</div>
        <div class="sc-value" style="color: var(--accent)">{fmt(result.totalRestAllocated)}</div>
        <div class="sc-sub">Everything not placed in RRSP</div>
      </div>
      {#if result.leftoverRrspCash > 0.01}
        <div class="summary-card sc-winner" style="border-color: var(--red)">
          <div class="sc-label">Unallocated RRSP Cash</div>
          <div class="sc-value" style="color: var(--red)">{fmt(result.leftoverRrspCash)}</div>
          <div class="sc-sub">More RRSP room than tickers to fill it</div>
        </div>
      {/if}
    </div>

    <div class="comp-wrap">
      <h2>Per-Ticker <em>Split</em></h2>
      <table class="comp-table">
        <thead>
          <tr>
            <th>Ticker</th>
            <th>Preference</th>
            <th>% Target</th>
            <th>Target $</th>
            <th>RRSP $</th>
            <th>Other $</th>
          </tr>
        </thead>
        <tbody>
          {#each result.holdings as a (a.holding.id)}
            <tr>
              <td class="metric" style="color: {colorFor(a.holding.id)}">{a.holding.ticker || '—'}</td>
              <td class="val-cell">{a.holding.prefersRrsp ? 'RRSP' : '—'}</td>
              <td class="val-cell">{fmtPct(a.holding.pct)}</td>
              <td class="val-cell">{fmt(a.targetAmount)}</td>
              <td class="val-cell" style="color: var(--green)">{fmt(a.rrspAmount)}</td>
              <td class="val-cell" style="color: var(--accent)">{fmt(a.restAmount)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <div class="comp-wrap">
      <h2>Per-Account <em>Breakdown</em></h2>
      <table class="comp-table">
        <thead>
          <tr>
            <th>Account</th>
            <th>Type</th>
            <th>Balance</th>
            <th>Invest</th>
            <th>Leave as Cash</th>
          </tr>
        </thead>
        <tbody>
          {#each result.accounts as a (a.account.id)}
            <tr>
              <td class="metric">{a.account.name || '—'}</td>
              <td class="val-cell">{a.account.isRrsp ? 'RRSP' : 'Other'}</td>
              <td class="val-cell">{fmt(a.account.amount)}</td>
              <td class="val-cell" style="color: var(--accent)">{fmt(a.invested)}</td>
              <td class="val-cell" class:na={a.idle <= 0.01} style="color: var(--red)">
                {a.idle > 0.01 ? fmt(a.idle) : '—'}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <p class="disclaimer">
      <strong>Not financial advice.</strong> This tool applies simple rules: it fills RRSP room with your RRSP-preferred tickers first (in the order you listed them), then uses any remaining RRSP room for the rest, and within each account type it spreads dollars proportional to account balance. It does not account for contribution limits, existing holdings, capital gains, or tax optimization beyond that.
    </p>
  </div>
</div>
