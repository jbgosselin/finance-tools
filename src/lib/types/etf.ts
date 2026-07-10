export enum Market {
  CA = 'CA',
  US = 'US',
}

export interface EtfDatabaseEntry {
  ticker: string
  market: Market
  dividendYield: number
  expenseRatio: number
}

export interface Etf extends EtfDatabaseEntry {
  id: string
}

export interface Scenario {
  grossDividend: number
  withholdingTax: number
  cost: number
  netBenefit: number
}

export interface EtfMetrics {
  rrsp: Scenario
  nonRegistered: Scenario
}

export interface EtfResult {
  etf: Etf
  color: string
  metrics: EtfMetrics
}
