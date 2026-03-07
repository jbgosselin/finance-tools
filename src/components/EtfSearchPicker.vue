<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import etfDatabase from '../data/etfDatabase'
import type { EtfDatabaseEntry } from '../types/etf'

const emit = defineEmits<{
  select: [data: EtfDatabaseEntry]
  'add-blank': []
}>()

const query = ref('')
const isOpen = ref(false)
const inputEl = ref<HTMLInputElement | null>(null)
const wrapEl = ref<HTMLElement | null>(null)

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  return etfDatabase.filter(e => e.ticker.toLowerCase().includes(q)).slice(0, 50)
})

function open() {
  isOpen.value = true
}

function select(etf: EtfDatabaseEntry) {
  emit('select', etf as EtfDatabaseEntry)
  query.value = ''
  inputEl.value?.focus()
}

function addBlank() {
  emit('add-blank')
  query.value = ''
  isOpen.value = false
}

function onEscape(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    isOpen.value = false
    inputEl.value?.blur()
  }
}

function onClickOutside(e: MouseEvent) {
  if (wrapEl.value && !wrapEl.value.contains(e.target as Node)) {
    isOpen.value = false
  }
}

onMounted(() => document.addEventListener('mousedown', onClickOutside))
onUnmounted(() => document.removeEventListener('mousedown', onClickOutside))
onMounted(() => document.addEventListener('keydown', onEscape))
onUnmounted(() => document.removeEventListener('keydown', onEscape))
</script>

<template>
  <div class="etf-picker" ref="wrapEl">
    <input
      ref="inputEl"
      class="etf-picker-input"
      type="text"
      placeholder="+ Search ETF or add blank..."
      v-model="query"
      @focus="open"
      @input="open"
      autocomplete="off"
      spellcheck="false"
    />
    <div v-if="isOpen" class="etf-picker-dropdown">
      <div
        v-for="etf in filtered"
        :key="etf.ticker"
        class="etf-picker-item"
        @mousedown.prevent="select(etf)"
      >
        <span class="pi-ticker">{{ etf.ticker }}</span>
        <span class="pi-badge">{{ etf.market === 'US' ? '🇺🇸 US' : '🇨🇦 CA' }}</span>
        <span class="pi-meta">{{ etf.dividendYield.toFixed(2) }}% yield</span>
        <span class="pi-meta">{{ etf.expenseRatio.toFixed(2) }}% MER</span>
      </div>
      <div v-if="filtered.length === 0 && query.trim()" class="etf-picker-empty">No matches</div>
      <div class="etf-picker-blank" @mousedown.prevent="addBlank">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Add blank ETF
      </div>
    </div>
  </div>
</template>
