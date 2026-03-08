import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('./components/HomePage.vue'),
    },
    {
      path: '/etf-comparison',
      component: () => import('./components/EtfComparisonPage.vue'),
    },
    {
      path: '/mortgage-vs-investment',
      component: () => import('./components/MortgageVsInvestmentPage.vue'),
    },
  ],
})

export default router
