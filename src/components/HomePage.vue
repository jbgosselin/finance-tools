<script setup lang="ts">
</script>

<template>
  <div class="page-header">
    <div class="eyebrow">Finance Tools</div>
    <h1>Your money,<br><em>your decisions</em></h1>
    <p>A collection of calculators for Canadian investors. No ads, no accounts, no data collected — everything runs in your browser.</p>
  </div>

  <div class="wrap">
    <div class="home-grid">
      <router-link to="/etf-comparison" class="tool-card">
        <div class="tool-card-icon">📊</div>
        <div class="tool-card-body">
          <div class="tool-card-name">ETF Comparison</div>
          <div class="tool-card-desc">Compare ETF costs, dividends, and withholding tax impact for RRSP vs TFSA vs non-registered accounts.</div>
        </div>
        <div class="tool-card-arrow">→</div>
      </router-link>

      <router-link to="/mortgage-vs-investment" class="tool-card">
        <div class="tool-card-icon">🏠</div>
        <div class="tool-card-body">
          <div class="tool-card-name">Mortgage vs Investment</div>
          <div class="tool-card-desc">Should you overpay your mortgage or invest the extra cash? Compare interest saved against after-tax investment returns.</div>
        </div>
        <div class="tool-card-arrow">→</div>
      </router-link>
    </div>
  </div>
</template>
