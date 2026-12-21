import { createRouter, createWebHistory } from 'vue-router'
import PublicLayout from '@/layouts/PublicLayout.vue'
import StaffLayout from '@/layouts/StaffLayout.vue'
import { useAuthStore } from '@/stores/auth'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    requiresOwner?: boolean
  }
}

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: PublicLayout,
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/features/public/HomePage.vue'),
        },
        {
          path: 'about',
          name: 'about',
          component: () => import('@/features/public/AboutPage.vue'),
        },
        {
          path: 'menu',
          name: 'menu',
          component: () => import('@/features/public/MenuPage.vue'),
        },
        {
          path: 'contact',
          name: 'contact',
          component: () => import('@/features/public/ContactPage.vue'),
        },
        {
          path: ':pathMatch(.*)*',
          name: 'not-found',
          component: () => import('@/features/public/NotFoundPage.vue'),
        },
      ],
    },
    {
      path: '/staff/login',
      name: 'staff-login',
      component: () => import('@/features/auth/StaffLoginPage.vue'),
    },
    {
      path: '/staff',
      component: StaffLayout,
      meta: { requiresAuth: true },
      redirect: { name: 'staff-dashboard' },
      children: [
        {
          path: 'dashboard',
          name: 'staff-dashboard',
          component: () => import('@/features/reports/DashboardPage.vue'),
        },
        {
          path: 'pos',
          name: 'staff-pos',
          component: () => import('@/features/pos/PosPage.vue'),
        },
        {
          path: 'orders',
          name: 'staff-orders',
          component: () => import('@/features/orders/OrderHistoryPage.vue'),
        },
        {
          path: 'orders/:id/receipt',
          name: 'staff-order-receipt',
          component: () => import('@/features/pos/ReceiptPage.vue'),
        },
        {
          path: 'inventory',
          name: 'staff-inventory',
          component: () => import('@/features/inventory/InventoryPage.vue'),
        },
        {
          path: 'inventory/movements',
          name: 'staff-inventory-movements',
          component: () => import('@/features/inventory/StockMovementsPage.vue'),
        },
        {
          path: 'menu',
          name: 'staff-menu',
          component: () => import('@/features/menu/MenuManagementPage.vue'),
          meta: { requiresOwner: true },
        },
        {
          path: 'reports/sales',
          name: 'staff-sales-report',
          component: () => import('@/features/reports/SalesReportPage.vue'),
          meta: { requiresOwner: true },
        },
        {
          path: 'reports/inventory',
          name: 'staff-inventory-report',
          component: () => import('@/features/reports/InventoryReportPage.vue'),
          meta: { requiresOwner: true },
        },
        {
          path: 'accounts',
          name: 'staff-accounts',
          component: () => import('@/features/staff/StaffAccountsPage.vue'),
          meta: { requiresOwner: true },
        },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  auth.restoreSession()

  if (to.name === 'staff-login' && auth.isAuthenticated) {
    return { name: 'staff-dashboard' }
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return {
      name: 'staff-login',
      query: { redirect: to.fullPath },
    }
  }

  if (to.meta.requiresOwner && !auth.isOwner) {
    return { name: 'staff-dashboard' }
  }

  return true
})
