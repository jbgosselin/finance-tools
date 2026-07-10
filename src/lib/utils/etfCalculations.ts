import { Market } from '../types/etf'
import type { Etf, Scenario, EtfMetrics } from '../types/etf'

const WITHHOLDING_TAX_RATE = 0.15

function calcScenario(etf: Etf, amount: number, applyWithholding: boolean): Scenario {
  const grossDividend = amount * (etf.dividendYield / 100)
  const withholdingTax = applyWithholding ? grossDividend * WITHHOLDING_TAX_RATE : 0
  const cost = amount * (etf.expenseRatio / 100)
  const netBenefit = grossDividend - withholdingTax - cost
  return { grossDividend, withholdingTax, cost, netBenefit }
}

export function calculateEtfMetrics(etf: Etf, amount: number): EtfMetrics {
  const isUS = etf.market === Market.US
  return {
    rrsp: calcScenario(etf, amount, false),
    nonRegistered: calcScenario(etf, amount, isUS),
  }
}
