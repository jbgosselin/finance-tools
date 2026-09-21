<script lang="ts">
  import '../app.css'
  import { page } from '$app/stores'

  let { children } = $props()
</script>

<svelte:head>
  <title>Finance Tools</title>
</svelte:head>

<nav class="site-nav">
  <div class="nav-inner">
    <a href="/" class="nav-brand">Finance Tools</a>
    <div class="nav-links">
      <a
        href="/etf-comparison"
        class="nav-link"
        class:active={$page.url.pathname === '/etf-comparison'}
      >ETF Comparison</a>
      <a
        href="/mortgage-vs-investment"
        class="nav-link"
        class:active={$page.url.pathname === '/mortgage-vs-investment'}
      >Mortgage vs Investment</a>
      <a
        href="/account-allocation"
        class="nav-link"
        class:active={$page.url.pathname === '/account-allocation'}
      >Account Allocation</a>
    </div>
  </div>
</nav>

{@render children()}
