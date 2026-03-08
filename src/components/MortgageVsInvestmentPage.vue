<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'
import { Chart, LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Legend } from 'chart.js'
import { calculateMortgageVsInvestment } from '../utils/mortgageCalculations'
import type { OverpaymentMode } from '../types/mortgage'

Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Legend)

const balance = ref(500000)
const annualRate = ref(5.5)
const amortizationYears = ref(25)
const overpayment = ref(10000)
const overpaymentMode = ref<OverpaymentMode>('annual')
const investmentReturnRate = ref(8)
const taxRate = ref(30)

const canvasRef = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

const result = computed(() =>
  calculateMortgageVsInvestment({
    balance: balance.value,
    annualRate: annualRate.value,
    amortizationYears: amortizationYears.value,
    overpayment: overpayment.value,
    overpaymentMode: overpaymentMode.value,
    investmentReturnRate: investmentReturnRate.value,
    taxRate: taxRate.value,
  })
)

function fmt(n: number): string {
  return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(n)
}

const monthlyGroups = computed(() => {
  const snapshots = result.value.monthlySnapshots
  const groups: { year: number; months: typeof snapshots; totalPeriodSaving: number; totalGain: number }[] = []
  let i = 0
  while (i < snapshots.length) {
    const chunk = snapshots.slice(i, i + 12)
    groups.push({
      year: Math.ceil((i + 1) / 12),
      months: chunk,
      totalPeriodSaving: chunk.reduce((s, m) => s + m.periodSaving,    0),
      totalGain:         chunk.reduce((s, m) => s + m.investmentGain,  0),
    })
    i += 12
  }
  return groups
})

function fmtYears(y: number): string {
  const yrs = Math.floor(y)
  const mos = Math.round((y - yrs) * 12)
  if (mos === 0) return `${yrs}y`
  if (yrs === 0) return `${mos}mo`
  return `${yrs}y ${mos}mo`
}

watch([result, canvasRef], () => {
  if (!canvasRef.value) return

  const snapshots = result.value.yearlySnapshots
  const labels = snapshots.map(s => `Y${s.year}`)
  const interestData = snapshots.map(s => s.cumulativeInterestSaved)
  const investData = snapshots.map(s => s.investmentGains)

  if (chartInstance) {
    chartInstance.data.labels = labels
    chartInstance.data.datasets[0].data = interestData
    chartInstance.data.datasets[1].data = investData
    chartInstance.update()
    return
  }

  chartInstance = new Chart(canvasRef.value, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Interest Saved',
          data: interestData,
          borderColor: '#60f0a0',
          backgroundColor: 'rgba(96,240,160,0.08)',
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.3,
          fill: true,
        },
        {
          label: 'Investment Gains (after tax)',
          data: investData,
          borderColor: '#c8f060',
          backgroundColor: 'rgba(200,240,96,0.08)',
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.3,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 200 },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          labels: {
            color: '#6b7080',
            font: { family: "'DM Mono', monospace", size: 11 },
            boxWidth: 12,
          },
        },
        tooltip: {
          backgroundColor: '#16181c',
          borderColor: '#2a2d35',
          borderWidth: 1,
          titleColor: '#6b7080',
          bodyColor: '#e8e9ec',
          titleFont: { family: "'DM Mono', monospace", size: 10 },
          bodyFont: { family: "'DM Mono', monospace", size: 11 },
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ${fmt(ctx.parsed.y ?? 0)}`,
          },
        },
      },
      scales: {
        x: {
          ticks: { color: '#6b7080', font: { family: "'DM Mono', monospace", size: 10 } },
          grid: { color: '#2a2d35' },
          border: { color: '#2a2d35' },
        },
        y: {
          ticks: {
            color: '#6b7080',
            font: { family: "'DM Mono', monospace", size: 10 },
            callback: (v) => fmt(Number(v)),
          },
          grid: { color: '#2a2d35' },
          border: { color: '#2a2d35' },
        },
      },
    },
  })
})

onUnmounted(() => {
  chartInstance?.destroy()
  chartInstance = null
})
</script>

<template>
  <div class="page-header">
    <div class="eyebrow">Mortgage vs Investment</div>
    <h1>Overpay or <em>invest?</em></h1>
    <p>Compare the interest you'd save by overpaying your mortgage against the after-tax returns from investing the same amount.</p>
  </div>

  <div class="wrap">
    <!-- Input card -->
    <div class="mortgage-inputs">
      <div class="mi-section">
        <div class="mi-label">Mortgage</div>
        <div class="mortgage-fields">
          <div class="field">
            <label>Balance ($)</label>
            <input type="number" v-model.number="balance" min="0" step="10000" />
          </div>
          <div class="field">
            <label>Interest Rate (%)</label>
            <input type="number" v-model.number="annualRate" min="0" max="30" step="0.1" />
          </div>
          <div class="field">
            <label>Amortization (years)</label>
            <input type="number" v-model.number="amortizationYears" min="1" max="30" step="1" />
          </div>
        </div>
      </div>

      <div class="mi-section">
        <div class="mi-label">Overpayment</div>
        <div class="cur-toggle" style="--cc: #c8f060">
          <button :class="{ active: overpaymentMode === 'monthly' }" @click="overpaymentMode = 'monthly'">Monthly</button>
          <button :class="{ active: overpaymentMode === 'annual' }" @click="overpaymentMode = 'annual'">Annual</button>
          <button :class="{ active: overpaymentMode === 'lump-sum' }" @click="overpaymentMode = 'lump-sum'">Lump Sum</button>
        </div>
        <div class="field">
          <label>Amount ($)</label>
          <input type="number" v-model.number="overpayment" min="0" step="1000" />
        </div>
      </div>

      <div class="mi-section">
        <div class="mi-label">Investment</div>
        <div class="mortgage-fields">
          <div class="field">
            <label>Annual Return (%)</label>
            <input type="number" v-model.number="investmentReturnRate" min="0" max="50" step="0.5" />
          </div>
          <div class="field">
            <label>Tax Rate on Gains (%)</label>
            <input type="number" v-model.number="taxRate" min="0" max="100" step="1" />
          </div>
        </div>
      </div>
    </div>

    <!-- Summary cards -->
    <div class="summary-cards">
      <div class="summary-card">
        <div class="sc-label">Interest Saved</div>
        <div class="sc-value" style="color: var(--green)">{{ fmt(result.totalInterestSaved) }}</div>
        <div class="sc-sub">
          Payoff: {{ fmtYears(result.yearsToPayoffWithOverpayment) }}
          vs {{ fmtYears(result.yearsToPayoffBaseline) }}
        </div>
      </div>

      <div class="summary-card">
        <div class="sc-label">Investment Gains <span class="sc-tag">after tax</span></div>
        <div class="sc-value" style="color: var(--accent)">{{ fmt(result.totalInvestmentValue - result.totalContributions) }}</div>
        <table class="sc-breakdown">
          <tr><td>Total value</td><td>{{ fmt(result.totalInvestmentValue) }}</td></tr>
          <tr><td>Contributions</td><td>{{ fmt(result.totalContributions) }}</td></tr>
          <tr><td>Tax paid</td><td class="neg">−{{ fmt(result.totalTaxPaid) }}</td></tr>
        </table>
      </div>

      <div class="summary-card" :class="{ 'sc-winner': true, [`sc-winner--${result.winner}`]: true }">
        <div class="sc-label">Winner</div>
        <div class="sc-value sc-winner-name">
          {{ result.winner === 'mortgage' ? 'Overpay Mortgage' : result.winner === 'investment' ? 'Invest' : 'Tie' }}
        </div>
        <div class="sc-sub" :class="result.netDifference >= 0 ? 'pos' : 'neg'">
          {{ result.netDifference >= 0 ? '+' : '' }}{{ fmt(result.netDifference) }} net
        </div>
      </div>
    </div>

    <!-- Chart -->
    <div class="chart-wrap">
      <canvas ref="canvasRef"></canvas>
    </div>

    <!-- Monthly breakdown table -->
    <div class="monthly-table-wrap">
      <table class="monthly-table">
        <thead>
          <tr>
            <th rowspan="2">Period</th>
            <th colspan="3" class="group-header group-mortgage col-sep">Mortgage with overpayment</th>
            <th colspan="3" class="group-header group-invest col-sep">Investment</th>
          </tr>
          <tr>
            <th class="group-mortgage col-sep">Balance</th>
            <th class="group-mortgage">Period saving</th>
            <th class="group-mortgage">Total saving</th>
            <th class="group-invest col-sep">Value</th>
            <th class="group-invest">Period gain</th>
            <th class="group-invest">Total gain</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="group in monthlyGroups" :key="group.year">
            <tr v-for="s in group.months" :key="s.month">
              <td class="col-month">Y{{ group.year }} M{{ String(((s.month - 1) % 12) + 1).padStart(2, '0') }}</td>
              <td class="col-sep">{{ fmt(s.mortgageBalance) }}</td>
              <td>{{ fmt(s.periodSaving) }}</td>
              <td>{{ fmt(s.totalSaving) }}</td>
              <td class="col-sep">{{ fmt(s.investmentValue) }}</td>
              <td class="col-gain">{{ fmt(s.investmentGain) }}</td>
              <td class="col-gain">{{ fmt(s.investmentTotalGain) }}</td>
            </tr>
            <tr class="year-total">
              <td>Year {{ group.year }}</td>
              <td class="col-sep">{{ fmt(group.months[group.months.length - 1].mortgageBalance) }}</td>
              <td>{{ fmt(group.totalPeriodSaving) }}</td>
              <td>{{ fmt(group.months[group.months.length - 1].totalSaving) }}</td>
              <td class="col-sep">{{ fmt(group.months[group.months.length - 1].investmentValue) }}</td>
              <td class="col-gain">{{ fmt(group.totalGain) }}</td>
              <td class="col-gain">{{ fmt(group.months[group.months.length - 1].investmentTotalGain) }}</td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <p class="disclaimer">
      <strong>Not financial advice.</strong> This calculator uses simplified assumptions: constant interest rate, no account fees, and tax applied to gains at a flat rate. Investment returns are not guaranteed. Consult a financial advisor before making decisions.
    </p>
  </div>
</template>
