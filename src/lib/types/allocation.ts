export interface Account {
  id: string
  name: string
  amount: number
  isRrsp: boolean
}

export interface Holding {
  id: string
  ticker: string
  pct: number
  prefersRrsp: boolean
}

export interface HoldingAllocation {
  holding: Holding
  targetAmount: number
  rrspAmount: number
  restAmount: number
}

export interface AccountAllocation {
  account: Account
  invested: number
  idle: number
}

export interface AllocationResult {
  holdings: HoldingAllocation[]
  accounts: AccountAllocation[]
  totalAmount: number
  rrspBudget: number
  restBudget: number
  totalRrspAllocated: number
  totalRestAllocated: number
  leftoverRrspCash: number
  pctSum: number
}
