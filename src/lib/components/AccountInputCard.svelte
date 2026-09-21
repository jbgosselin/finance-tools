<script lang="ts">
  import type { Account } from '$lib/types/allocation'

  let {
    account = $bindable(),
    index,
    color,
    removable,
    onremove,
  }: {
    account: Account
    index: number
    color: string
    removable: boolean
    onremove: () => void
  } = $props()

  let focused = $state(false)

  function setType(isRrsp: boolean) {
    account = { ...account, isRrsp }
  }

  const AMOUNT_NAV_KEYS = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']

  // Native number inputs otherwise accept e/+/- (valid in a float) and silently vary by
  // browser on stray characters like commas — block anything but digits and one decimal point.
  function onAmountKeydown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (AMOUNT_NAV_KEYS.includes(e.key)) return
    if (/^[0-9]$/.test(e.key)) return

    if (e.key === '.') {
      const input = e.target as HTMLInputElement
      const hasDot = input.value.includes('.')
      const dotSelected = hasDot && input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0).includes('.')
      if (!hasDot || dotSelected) return
    }

    e.preventDefault()
  }

  function sanitizeAmountText(raw: string): number {
    const cleaned = raw.replace(/[^0-9.]/g, '')
    const firstDot = cleaned.indexOf('.')
    const normalized = firstDot === -1
      ? cleaned
      : cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, '')
    const amount = parseFloat(normalized)
    return Number.isFinite(amount) ? amount : 0
  }

  function onAmountPaste(e: ClipboardEvent) {
    e.preventDefault()
    const raw = e.clipboardData?.getData('text') ?? ''
    account = { ...account, amount: sanitizeAmountText(raw) }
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
    <label>Account Name</label>
    <input
      type="text"
      placeholder="e.g. RRSP - Jane"
      maxlength="40"
      bind:value={account.name}
      onfocus={() => (focused = true)}
      onblur={() => (focused = false)}
    />
  </div>

  <div class="field">
    <label>Balance ($)</label>
    <input
      type="number"
      placeholder="20000"
      min="0"
      step="1000"
      bind:value={account.amount}
      onkeydown={onAmountKeydown}
      onpaste={onAmountPaste}
      onfocus={() => (focused = true)}
      onblur={() => (focused = false)}
    />
  </div>

  <div class="cur-toggle" style="--cc: {color}">
    <button class:active={!account.isRrsp} onclick={() => setType(false)}>Other</button>
    <button class:active={account.isRrsp} onclick={() => setType(true)}>RRSP</button>
  </div>
</div>
