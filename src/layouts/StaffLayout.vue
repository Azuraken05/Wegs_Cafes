<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import {
  ArrowLeftRight,
  BarChart3,
  Boxes,
  ClipboardList,
  Coffee,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  Users,
  X,
} from 'lucide-vue-next'
import WegsLogo from '@/components/WegsLogo.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const drawerOpen = ref(false)

const staffLinks = [
  { label: 'Dashboard', to: '/staff/dashboard', icon: LayoutDashboard },
  { label: 'POS / New Order', to: '/staff/pos', icon: ShoppingBag },
  { label: 'Order History', to: '/staff/orders', icon: ClipboardList },
  { label: 'Inventory', to: '/staff/inventory', icon: Boxes },
  { label: 'Stock Log', to: '/staff/inventory/movements', icon: ArrowLeftRight },
]

const ownerLinks = [
  { label: 'Menu Management', to: '/staff/menu', icon: Coffee },
  { label: 'Sales Report', to: '/staff/reports/sales', icon: BarChart3 },
  { label: 'Inventory Report', to: '/staff/reports/inventory', icon: FileSpreadsheet },
  { label: 'Staff Accounts', to: '/staff/accounts', icon: Users },
]

async function handleLogout() {
  auth.logout()
  drawerOpen.value = false
  await router.push({ name: 'staff-login' })
}
</script>

<template>
  <div class="flex min-h-screen bg-wegs-bg text-wegs-text">
    <a
      href="#main-content"
      class="sr-only fixed top-3 left-3 z-50 rounded-xl bg-wegs-accent px-4 py-2 text-sm font-semibold text-wegs-bg focus:not-sr-only"
    >
      Skip to main content
    </a>
    <div
      v-if="drawerOpen"
      class="fixed inset-0 z-40 bg-black/70 lg:hidden"
      @click="drawerOpen = false"
    />

    <aside
      :class="[
        'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-wegs-border bg-wegs-surface transition-transform duration-200 lg:static lg:translate-x-0',
        drawerOpen ? 'translate-x-0' : '-translate-x-full',
      ]"
    >
      <div class="flex h-16 items-center justify-between border-b border-wegs-border px-5">
        <RouterLink to="/staff/dashboard" @click="drawerOpen = false">
          <WegsLogo size="sm" />
        </RouterLink>
        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-xl text-wegs-muted hover:bg-wegs-surface-elevated hover:text-wegs-text lg:hidden"
          aria-label="Close sidebar"
          @click="drawerOpen = false"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <nav class="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Staff Navigation">
        <div>
          <p class="mb-2 px-3 text-xs font-semibold tracking-wider text-wegs-muted uppercase">
            Staff
          </p>
          <div class="space-y-1">
            <RouterLink
              v-for="item in staffLinks"
              :key="item.to"
              :to="item.to"
              class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-wegs-muted transition-colors hover:bg-wegs-surface-elevated hover:text-wegs-text"
              active-class="bg-wegs-accent text-wegs-bg hover:bg-wegs-accent-hover hover:text-wegs-bg font-semibold"
              @click="drawerOpen = false"
            >
              <component :is="item.icon" class="h-4 w-4 shrink-0" />
              <span>{{ item.label }}</span>
            </RouterLink>
          </div>
        </div>

        <div v-if="auth.isOwner">
          <p class="mb-2 px-3 text-xs font-semibold tracking-wider text-wegs-muted uppercase">
            Owner Only
          </p>
          <div class="space-y-1">
            <RouterLink
              v-for="item in ownerLinks"
              :key="item.to"
              :to="item.to"
              class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-wegs-muted transition-colors hover:bg-wegs-surface-elevated hover:text-wegs-text"
              active-class="bg-wegs-accent text-wegs-bg hover:bg-wegs-accent-hover hover:text-wegs-bg font-semibold"
              @click="drawerOpen = false"
            >
              <component :is="item.icon" class="h-4 w-4 shrink-0" />
              <span>{{ item.label }}</span>
            </RouterLink>
          </div>
        </div>
      </nav>

      <div class="space-y-3 border-t border-wegs-border p-4">
        <div v-if="auth.user" class="flex items-center justify-between gap-2">
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-wegs-text">{{ auth.user.name }}</p>
            <p class="truncate text-xs text-wegs-muted">@{{ auth.user.username }}</p>
          </div>
          <span
            class="shrink-0 rounded-full bg-wegs-accent/15 px-2.5 py-0.5 text-[11px] font-semibold text-wegs-accent uppercase"
          >
            {{ auth.user.role }}
          </span>
        </div>

        <button
          type="button"
          class="flex w-full items-center justify-center gap-2 rounded-xl border border-wegs-border bg-wegs-bg px-3 py-2 text-sm font-semibold text-wegs-muted transition-colors hover:border-red-500/40 hover:text-red-300"
          @click="handleLogout"
        >
          <LogOut class="h-4 w-4" />
          <span>Log out</span>
        </button>
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-wegs-border bg-wegs-bg/90 px-4 backdrop-blur lg:hidden"
      >
        <button
          type="button"
          class="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-wegs-border bg-wegs-surface text-wegs-text"
          aria-label="Open sidebar"
          @click="drawerOpen = true"
        >
          <Menu class="h-5 w-5" />
        </button>
        <WegsLogo size="sm" />
      </header>

      <main id="main-content" class="flex-1 p-5 sm:p-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>
