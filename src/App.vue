<script setup lang="ts">
</script>

<template>
  <nav class="site-nav">
    <div class="nav-inner">
      <router-link to="/" class="nav-brand">Finance Tools</router-link>
      <div class="nav-links">
        <router-link to="/etf-comparison" class="nav-link">ETF Comparison</router-link>
        <router-link to="/mortgage-vs-investment" class="nav-link">Mortgage vs Investment</router-link>
      </div>
    </div>
  </nav>
  <router-view />
</template>
