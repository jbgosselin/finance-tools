export type OverpaymentMode = 'lump-sum' | 'monthly' | 'annual'

export interface MortgageInputs {
  balance: number
  annualRate: number
  amortizationYears: number
  overpayment: number
  overpaymentMode: OverpaymentMode
  investmentReturnRate: number
  taxRate: number
}

export interface YearSnapshot {
  year: number
  cumulativeInterestSaved: number
  investmentGains: number
}

export interface MonthSnapshot {
  month: number
  mortgageBalance: number
  periodSaving: number
  totalSaving: number
  investmentGain: number
  investmentTotalGain: number
  investmentValue: number
}

export interface CalculationResult {
  totalInterestSaved: number
  totalInvestmentValue: number
  totalContributions: number
  totalTaxPaid: number
  netDifference: number
  winner: 'mortgage' | 'investment' | 'tie'
  yearlySnapshots: YearSnapshot[]
  monthlySnapshots: MonthSnapshot[]
  yearsToPayoffWithOverpayment: number
  yearsToPayoffBaseline: number
}
