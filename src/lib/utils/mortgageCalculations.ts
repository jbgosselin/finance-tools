import type { MortgageInputs, CalculationResult, YearSnapshot, MonthSnapshot } from '../types/mortgage'

function monthlyPayment(principal: number, monthlyRate: number, totalMonths: number): number {
  if (monthlyRate === 0) return principal / totalMonths
  return (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
    (Math.pow(1 + monthlyRate, totalMonths) - 1)
}

export function calculateMortgageVsInvestment(inputs: MortgageInputs): CalculationResult {
  const {
    balance,
    annualRate,
    amortizationYears,
    overpayment,
    overpaymentMode,
    investmentReturnRate,
    taxRate,
  } = inputs

  const monthlyRate = annualRate / 100 / 12
  const totalMonths = amortizationYears * 12
  const basePayment = monthlyPayment(balance, monthlyRate, totalMonths)
  const monthlyInvestReturn = Math.pow(1 + investmentReturnRate / 100, 1 / 12) - 1

  // ── Per-month state ──
  let basePrincipal = balance
  let baseInterestCum = 0

  let overPrincipal = overpaymentMode === 'lump-sum' ? Math.max(0, balance - overpayment) : balance
  let overInterestCum = 0

  // Lump-sum seeds the investment immediately; periodic modes contribute monthly
  let investmentValue = overpaymentMode === 'lump-sum' ? overpayment : 0
  let totalContributions = overpaymentMode === 'lump-sum' ? overpayment : 0
  let cumulativeSaving = 0
  let cumulativeGain = 0

  let payoffMonth = totalMonths
  let yearsToPayoffWithOverpayment = amortizationYears
  let paidOff = false

  const yearlySnapshots: YearSnapshot[] = []
  const monthlySnapshots: MonthSnapshot[] = []

  for (let m = 1; m <= totalMonths; m++) {
    // ── Baseline ──
    let baseInterestThisMonth = 0
    if (basePrincipal > 0) {
      baseInterestThisMonth = basePrincipal * monthlyRate
      baseInterestCum += baseInterestThisMonth
      basePrincipal = Math.max(0, basePrincipal - Math.min(basePayment - baseInterestThisMonth, basePrincipal))
    }

    // ── Overpayment ──
    let overInterestThisMonth = 0
    const overWasActive = overPrincipal > 0
    if (overWasActive) {
      overInterestThisMonth = overPrincipal * monthlyRate
      overInterestCum += overInterestThisMonth
      let payment = basePayment
      if (overpaymentMode === 'monthly') payment += overpayment
      else if (overpaymentMode === 'annual' && m % 12 === 0) payment += overpayment
      overPrincipal = Math.max(0, overPrincipal - Math.min(payment - overInterestThisMonth, overPrincipal))
    }

    // ── Investment (grows until payoff; lump-sum contribution already seeded) ──
    let investGain = 0
    if (!paidOff) {
      let contribution = 0
      if (overpaymentMode === 'monthly') contribution = overpayment
      else if (overpaymentMode === 'annual' && (m - 1) % 12 === 0) contribution = overpayment
      investmentValue += contribution
      investGain = investmentValue * monthlyInvestReturn
      investmentValue += investGain
      totalContributions += contribution
      cumulativeGain += investGain
    }

    // ── Monthly snapshot (while overpay mortgage was active this month) ──
    if (overWasActive) {
      const periodSaving = baseInterestThisMonth - overInterestThisMonth
      cumulativeSaving += periodSaving
      monthlySnapshots.push({
        month: m,
        mortgageBalance: overPrincipal,
        periodSaving,
        totalSaving: cumulativeSaving,
        investmentGain: investGain,
        investmentTotalGain: cumulativeGain,
        investmentValue,
      })
    }

    // ── Detect payoff (only when mortgage was active and just reached 0) ──
    if (overWasActive && overPrincipal <= 0 && !paidOff) {
      paidOff = true
      payoffMonth = m
      yearsToPayoffWithOverpayment = m / 12
    }

    // ── Yearly snapshot (at year boundaries and at the payoff month) ──
    const isYearEnd = m % 12 === 0
    const isPayoffMonth = paidOff && m === payoffMonth
    if ((isYearEnd || isPayoffMonth) && m <= payoffMonth) {
      const cumInterestSaved = Math.max(0, baseInterestCum - overInterestCum)
      const g = Math.max(0, investmentValue - totalContributions)
      const atv = totalContributions + g * (1 - taxRate / 100)
      yearlySnapshots.push({
        year: Math.ceil(m / 12),
        cumulativeInterestSaved: cumInterestSaved,
        investmentGains: Math.max(0, atv - totalContributions),
      })
    }
  }

  // ── Summary ──
  const gains = Math.max(0, investmentValue - totalContributions)
  const taxPaid = gains * (taxRate / 100)
  const afterTaxValue = totalContributions + gains - taxPaid

  const totalInterestSaved = Math.max(0, baseInterestCum - overInterestCum)
  const totalInvestmentGains = Math.max(0, afterTaxValue - totalContributions)
  const netDifference = totalInvestmentGains - totalInterestSaved

  const winner: 'mortgage' | 'investment' | 'tie' =
    Math.abs(netDifference) < 1
      ? 'tie'
      : netDifference > 0
        ? 'investment'
        : 'mortgage'

  return {
    totalInterestSaved,
    totalInvestmentValue: afterTaxValue,
    totalContributions,
    totalTaxPaid: taxPaid,
    netDifference,
    winner,
    yearlySnapshots,
    monthlySnapshots,
    yearsToPayoffWithOverpayment,
    yearsToPayoffBaseline: amortizationYears,
  }
}
