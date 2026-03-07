import raw from './etfDatabase.json'
import { Market } from '../types/etf'
import type { EtfDatabaseEntry } from '../types/etf'

const etfDatabase: EtfDatabaseEntry[] = (raw as [string, string, number, number][]).map(
  ([ticker, market, dividendYield, expenseRatio]) => ({
    ticker,
    market: market as Market,
    dividendYield,
    expenseRatio,
  })
)

export default etfDatabase
