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

  // ── Overpayment amortization (determines payoff horizon) ──
  let overpayPrincipal = balance
  let overpayInterest = 0
  let yearsToPayoffWithOverpayment = amortizationYears
  let payoffMonths = totalMonths

  if (overpaymentMode === 'lump-sum') {
    overpayPrincipal = Math.max(0, balance - overpayment)
  }

  for (let m = 1; m <= totalMonths; m++) {
    if (overpayPrincipal <= 0) break
    const interest = overpayPrincipal * monthlyRate
    overpayInterest += interest
    let payment = basePayment
    if (overpaymentMode === 'monthly') {
      payment += overpayment
    } else if (overpaymentMode === 'annual' && m % 12 === 0) {
      payment += overpayment
    }
    const principalPaid = Math.min(payment - interest, overpayPrincipal)
    overpayPrincipal -= principalPaid
    payoffMonths = m
    if (overpayPrincipal <= 0) {
      yearsToPayoffWithOverpayment = m / 12
      break
    }
  }

  if (overpayPrincipal > 0) {
    yearsToPayoffWithOverpayment = amortizationYears
    payoffMonths = totalMonths
  }

  // ── Baseline amortization (full term — to compute true total interest saved) ──
  let baseInterest = 0
  let basePrincipal = balance
  for (let m = 1; m <= totalMonths; m++) {
    const interest = basePrincipal * monthlyRate
    baseInterest += interest
    const principal = Math.min(basePayment - interest, basePrincipal)
    basePrincipal -= principal
    if (basePrincipal <= 0) break
  }

  // ── Investment growth over payoff period ──
  let investmentValue = 0
  let totalContributions = 0

  if (overpaymentMode === 'lump-sum') {
    totalContributions = overpayment
    investmentValue = overpayment * Math.pow(1 + monthlyInvestReturn, payoffMonths)
  } else {
    for (let m = 1; m <= payoffMonths; m++) {
      let contribution = 0
      if (overpaymentMode === 'monthly') {
        contribution = overpayment
      } else if (overpaymentMode === 'annual' && (m - 1) % 12 === 0) {
        contribution = overpayment
      }
      investmentValue = (investmentValue + contribution) * (1 + monthlyInvestReturn)
      totalContributions += contribution
    }
  }

  // After-tax: tax applies only to gains
  const gains = Math.max(0, investmentValue - totalContributions)
  const taxPaid = gains * (taxRate / 100)
  const afterTaxValue = totalContributions + gains - taxPaid

  const totalInterestSaved = Math.max(0, baseInterest - overpayInterest)
  const totalInvestmentGains = Math.max(0, afterTaxValue - totalContributions)
  const netDifference = totalInvestmentGains - totalInterestSaved

  // ── Yearly snapshots (only up to payoff year) ──
  const yearlySnapshots: YearSnapshot[] = []
  const payoffYears = Math.ceil(payoffMonths / 12)

  for (let year = 1; year <= payoffYears; year++) {
    const months = Math.min(year * 12, payoffMonths)

    // Cumulative interest saved at this year
    let bBase = balance
    let bOver = overpaymentMode === 'lump-sum' ? Math.max(0, balance - overpayment) : balance
    let intBase = 0
    let intOver = 0
    const pay = basePayment

    for (let m = 1; m <= months; m++) {
      if (bBase > 0) {
        const i = bBase * monthlyRate
        intBase += i
        bBase -= Math.min(pay - i, bBase)
      }
      if (bOver > 0) {
        const i = bOver * monthlyRate
        intOver += i
        let p = pay
        if (overpaymentMode === 'monthly') p += overpayment
        else if (overpaymentMode === 'annual' && m % 12 === 0) p += overpayment
        bOver -= Math.min(p - i, bOver)
      }
    }

    const cumInterestSaved = Math.max(0, intBase - intOver)

    // Investment value at this year (after tax)
    let iv = 0
    let contrib = 0
    if (overpaymentMode === 'lump-sum') {
      contrib = overpayment
      iv = overpayment * Math.pow(1 + monthlyInvestReturn, months)
    } else {
      for (let m = 1; m <= months; m++) {
        let c = 0
        if (overpaymentMode === 'monthly') c = overpayment
        else if (overpaymentMode === 'annual' && (m - 1) % 12 === 0) c = overpayment
        iv = (iv + c) * (1 + monthlyInvestReturn)
        contrib += c
      }
    }
    const g = Math.max(0, iv - contrib)
    const atv = contrib + g * (1 - taxRate / 100)

    yearlySnapshots.push({
      year,
      cumulativeInterestSaved: cumInterestSaved,
      investmentGains: Math.max(0, atv - contrib),
    })
  }

  // ── Monthly snapshots ──
  const monthlySnapshots: MonthSnapshot[] = []
  let mBal = overpaymentMode === 'lump-sum' ? Math.max(0, balance - overpayment) : balance
  let mBaseBal = balance
  let iVal = overpaymentMode === 'lump-sum' ? overpayment : 0
  let cumulativeSaving = 0
  let cumulativeGain = 0

  for (let m = 1; m <= payoffMonths; m++) {
    if (mBal <= 0) break
    const mortInterest = mBal * monthlyRate
    const baseInterest = mBaseBal * monthlyRate
    let payment = basePayment
    let contribution = 0
    if (overpaymentMode === 'monthly') {
      payment += overpayment
      contribution = overpayment
    } else if (overpaymentMode === 'annual') {
      if (m % 12 === 0) payment += overpayment
      if ((m - 1) % 12 === 0) contribution = overpayment
    }
    const principalPaid = Math.min(payment - mortInterest, mBal)
    mBal = Math.max(0, mBal - principalPaid)
    mBaseBal = Math.max(0, mBaseBal - Math.min(basePayment - baseInterest, mBaseBal))

    const periodSaving = baseInterest - mortInterest
    cumulativeSaving += periodSaving

    iVal += contribution
    const investGain = iVal * monthlyInvestReturn
    iVal += investGain
    cumulativeGain += investGain

    monthlySnapshots.push({
      month: m,
      mortgageBalance: mBal,
      periodSaving,
      totalSaving: cumulativeSaving,
      investmentGain: investGain,
      investmentTotalGain: cumulativeGain,
      investmentValue: iVal,
    })
  }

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
