<script setup lang="ts">
import { ref, computed } from 'vue'
import EtfInputCard from './EtfInputCard.vue'
import EtfSearchPicker from './EtfSearchPicker.vue'
import ComparisonTable from './ComparisonTable.vue'
import { calculateEtfMetrics } from '../utils/etfCalculations'
import { Market } from '../types/etf'
import type { Etf, EtfDatabaseEntry } from '../types/etf'
import etfDatabase from '../data/etfDatabase.json'

const COLORS = ['#c8f060', '#60c8f0', '#f0a060', '#c060f0', '#60f0c8', '#f06090', '#f0e060', '#a060f0']

const investmentAmount = ref(10000)

function newEtf(): Etf {
  return { id: crypto.randomUUID(), ticker: '', dividendYield: 0, expenseRatio: 0, market: Market.CA }
}

function etfFromDatabase(ticker: string): Etf {
  const entry = etfDatabase.find(e => e.ticker === ticker)!
  return { id: crypto.randomUUID(), ...entry as EtfDatabaseEntry }
}

const etfs = ref<Etf[]>([
  etfFromDatabase('VFV'),
  etfFromDatabase('VOO'),
])

function addEtf() {
  etfs.value.push(newEtf())
}

function addFromDatabase(data: EtfDatabaseEntry): void {
  etfs.value.push({ id: crypto.randomUUID(), ticker: data.ticker, dividendYield: data.dividendYield, expenseRatio: data.expenseRatio, market: data.market })
}

function removeEtf(id: string) {
  etfs.value = etfs.value.filter(e => e.id !== id)
}

const results = computed(() =>
  etfs.value.map((etf, idx) => ({
    etf,
    color: COLORS[idx % COLORS.length],
    metrics: calculateEtfMetrics(etf, investmentAmount.value || 0),
  }))
)
</script>

<template>
  <header class="page-header">
    <h1>🍁 Canadian ETF Cost &amp;<br><em>Dividend</em> Analyzer</h1>
    <p>Choosing between a CAN-listed ETF and its US-listed equivalent isn't just about MER — withholding tax on dividends can quietly erode returns depending on your account type. This tool helps you compare the real after-tax cost of Canadian ETFs side by side, factoring in the 15% U.S. withholding tax that applies in non-registered and TFSA accounts but is waived in an RRSP.</p>
  </header>

  <div class="wrap">
    <div class="invest-bar">
      <label>Amount Invested (CAD)</label>
      <input
        v-model.number="investmentAmount"
        type="number"
        placeholder="e.g. 10000"
        min="0"
        step="100"
      />
      <EtfSearchPicker class="invest-bar-picker" @select="addFromDatabase" @add-blank="addEtf" />
    </div>

    <div class="etf-grid">
      <EtfInputCard
        v-for="(etf, idx) in etfs"
        :key="etf.id"
        v-model="etfs[idx]"
        :index="idx + 1"
        :color="COLORS[idx % COLORS.length]"
        :removable="true"
        @remove="removeEtf(etf.id)"
      />
    </div>

    <div class="results-section">
      <ComparisonTable :results="results" />
    </div>
  </div>
</template>
