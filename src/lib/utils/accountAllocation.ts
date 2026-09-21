import type { Account, Holding, HoldingAllocation, AccountAllocation, AllocationResult } from '../types/allocation'

export function calculateAllocation(accounts: Account[], holdings: Holding[]): AllocationResult {
  const totalAmount = accounts.reduce((sum, a) => sum + (a.amount || 0), 0)
  const rrspBudget = accounts.filter(a => a.isRrsp).reduce((sum, a) => sum + (a.amount || 0), 0)
  const restBudget = totalAmount - rrspBudget

  const pctSum = holdings.reduce((sum, h) => sum + (h.pct || 0), 0)
  const targets = new Map(holdings.map(h => [h.id, pctSum > 0 ? ((h.pct || 0) / pctSum) * totalAmount : 0]))

  // RRSP-preferred tickers get first claim on RRSP room, in entry order; the rest fill whatever's left.
  const rrspFirst = [...holdings].sort((a, b) => Number(b.prefersRrsp) - Number(a.prefersRrsp))

  let remainingRrsp = rrspBudget
  const allocations = new Map<string, HoldingAllocation>()
  for (const holding of rrspFirst) {
    const targetAmount = targets.get(holding.id) ?? 0
    const rrspAlloc = Math.min(targetAmount, remainingRrsp)
    remainingRrsp -= rrspAlloc
    allocations.set(holding.id, {
      holding,
      targetAmount,
      rrspAmount: rrspAlloc,
      restAmount: targetAmount - rrspAlloc,
    })
  }

  const orderedHoldings = holdings.map(h => allocations.get(h.id)!)
  const totalRrspAllocated = orderedHoldings.reduce((sum, a) => sum + a.rrspAmount, 0)
  const totalRestAllocated = orderedHoldings.reduce((sum, a) => sum + a.restAmount, 0)

  // Within each bucket (RRSP / everything else), spread that bucket's total across its accounts
  // proportional to balance — the tool has no basis to prefer one TFSA over another, say.
  const accountAllocations: AccountAllocation[] = accounts.map(account => {
    const bucketBudget = account.isRrsp ? rrspBudget : restBudget
    const bucketAllocated = account.isRrsp ? totalRrspAllocated : totalRestAllocated
    const weight = bucketBudget > 0 ? (account.amount || 0) / bucketBudget : 0
    const invested = weight * bucketAllocated
    return { account, invested, idle: (account.amount || 0) - invested }
  })

  return {
    holdings: orderedHoldings,
    accounts: accountAllocations,
    totalAmount,
    rrspBudget,
    restBudget,
    totalRrspAllocated,
    totalRestAllocated,
    leftoverRrspCash: remainingRrsp,
    pctSum,
  }
}
