<script setup lang="ts">
import { ref } from 'vue'
import { Market } from '../types/etf'
import type { Etf } from '../types/etf'

const etf = defineModel<Etf>({ required: true })

const props = defineProps<{
  index: number
  color: string
  removable: boolean
}>()

const emit = defineEmits(['remove'])

const focused = ref(false)

function setMarket(market: Market) {
  etf.value = { ...etf.value, market }
}

function onFocus() { focused.value = true }
function onBlur() { focused.value = false }

function onTickerInput(e: Event) {
  const target = e.target as HTMLInputElement
  etf.value = { ...etf.value, ticker: target.value.toUpperCase() }
  target.value = etf.value.ticker
}
</script>

<template>
  <div class="etf-card" :class="{ focused }" :style="{ '--cc': color }">
    <div class="card-top">
      <div class="card-index">{{ index }}</div>
      <button
        class="remove-btn"
        :disabled="!removable"
        @click="emit('remove')"
      >✕</button>
    </div>

    <div class="field">
      <label>Ticker</label>
      <input
        type="text"
        placeholder="e.g. XEQT"
        :value="etf.ticker"
        maxlength="10"
        @input="onTickerInput"
        @focus="onFocus"
        @blur="onBlur"
      />
    </div>

    <div class="cur-toggle" :style="{ '--cc': color }">
      <button :class="{ active: etf.market === Market.CA }" @click="setMarket(Market.CA)">🇨🇦 CA</button>
      <button :class="{ active: etf.market === Market.US }" @click="setMarket(Market.US)">🇺🇸 US</button>
    </div>

    <div class="row-2">
      <div class="field">
        <label>Yield (%)</label>
        <input
          type="number"
          placeholder="2.50"
          min="0"
          step="0.01"
          v-model.number="etf.dividendYield"
          @focus="onFocus"
          @blur="onBlur"
        />
      </div>
      <div class="field">
        <label>MER (%)</label>
        <input
          type="number"
          placeholder="0.20"
          min="0"
          step="0.01"
          v-model.number="etf.expenseRatio"
          @focus="onFocus"
          @blur="onBlur"
        />
      </div>
    </div>
  </div>
</template>
