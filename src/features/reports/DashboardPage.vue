<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { AlertTriangle, ArrowRight, Banknote, ReceiptText, ShoppingBag } from 'lucide-vue-next'
import StateCard from '@/components/StateCard.vue'
import { isLowStock } from '@/lib/inventory'
import { formatCentavos } from '@/lib/money'
import { repositories } from '@/repositories'
import type { Ingredient, Order } from '@/types'

const orders = ref<Order[]>([])
const ingredients = ref<Ingredient[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

function localDateKey(iso: string): string {
  const d = new Date(iso)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const todayKey = localDateKey(new Date().toISOString())

const todaysOrders = computed(() => orders.value.filter((o) => localDateKey(o.created_at) === todayKey))
const todaysSalesCentavos = computed(() =>
  todaysOrders.value.reduce((sum, o) => sum + o.total_centavos, 0),
)
const lowStockItems = computed(() => ingredients.value.filter(isLowStock))
const recentOrders = computed(() => orders.value.slice(0, 5))

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

async function loadDashboard() {
  loading.value = true
  errorMessage.value = null
  try {
    const [orderList, ingList] = await Promise.all([
      repositories.orders.list({ includeDeleted: false }),
      repositories.ingredients.list(),
    ])
    orders.value = orderList
    ingredients.value = ingList
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Unable to load dashboard.'
  } finally {
    loading.value = false
  }
}

onMounted(loadDashboard)
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div class="space-y-1">
        <h1 class="font-display text-3xl font-bold text-wegs-text">Dashboard</h1>
        <p class="text-sm text-wegs-muted">Today's snapshot of sales, orders, and stock alerts.</p>
      </div>

      <RouterLink
        to="/staff/pos"
        class="inline-flex items-center gap-2 rounded-xl bg-wegs-accent px-4 py-2.5 text-sm font-semibold text-wegs-bg hover:bg-wegs-accent-hover"
      >
        <ShoppingBag class="h-4 w-4" />
        <span>New Order</span>
      </RouterLink>
    </header>

    <StateCard v-if="loading" variant="loading" title="Loading dashboard..." />
    <StateCard
      v-else-if="errorMessage"
      variant="error"
      title="Failed to load dashboard"
      :description="errorMessage"
      retryable
      @retry="loadDashboard"
    />

    <template v-else>
      <section class="grid gap-4 sm:grid-cols-3">
        <div class="space-y-2 rounded-2xl border border-wegs-border bg-wegs-surface p-5">
          <div class="flex items-center gap-2 text-xs font-semibold text-wegs-muted uppercase">
            <Banknote class="h-4 w-4 text-wegs-accent" />
            <span>Today's Sales</span>
          </div>
          <p class="font-display text-3xl font-bold text-wegs-text tabular-nums">
            {{ formatCentavos(todaysSalesCentavos) }}
          </p>
        </div>

        <div class="space-y-2 rounded-2xl border border-wegs-border bg-wegs-surface p-5">
          <div class="flex items-center gap-2 text-xs font-semibold text-wegs-muted uppercase">
            <ReceiptText class="h-4 w-4 text-wegs-accent" />
            <span>Today's Orders</span>
          </div>
          <p class="font-display text-3xl font-bold text-wegs-text tabular-nums">
            {{ todaysOrders.length }}
          </p>
        </div>

        <div class="space-y-2 rounded-2xl border border-wegs-border bg-wegs-surface p-5">
          <div class="flex items-center gap-2 text-xs font-semibold text-wegs-muted uppercase">
            <AlertTriangle class="h-4 w-4 text-amber-400" />
            <span>Low-Stock Alerts</span>
          </div>
          <p
            :class="[
              'font-display text-3xl font-bold tabular-nums',
              lowStockItems.length > 0 ? 'text-amber-300' : 'text-emerald-400',
            ]"
          >
            {{ lowStockItems.length }}
          </p>
        </div>
      </section>

      <div class="grid gap-6 lg:grid-cols-2">
        <section class="space-y-4 rounded-2xl border border-wegs-border bg-wegs-surface p-5">
          <div class="flex items-center justify-between">
            <h2 class="font-display text-xl font-bold text-wegs-text">Low-Stock Alerts</h2>
            <RouterLink
              to="/staff/inventory"
              class="inline-flex items-center gap-1 text-xs font-semibold text-wegs-accent hover:text-wegs-accent-hover"
            >
              <span>Manage</span>
              <ArrowRight class="h-3.5 w-3.5" />
            </RouterLink>
          </div>

          <p v-if="lowStockItems.length === 0" class="py-6 text-center text-sm text-wegs-muted">
            All ingredients are above their low-stock threshold.
          </p>
          <ul v-else class="divide-y divide-wegs-border">
            <li
              v-for="item in lowStockItems"
              :key="item.id"
              class="flex items-center justify-between py-3 text-sm"
            >
              <span class="font-semibold text-wegs-text">{{ item.name }}</span>
              <span class="font-semibold text-amber-300 tabular-nums">
                {{ item.stock }} / {{ item.low_level }} {{ item.unit }}
              </span>
            </li>
          </ul>
        </section>

        <section class="space-y-4 rounded-2xl border border-wegs-border bg-wegs-surface p-5">
          <div class="flex items-center justify-between">
            <h2 class="font-display text-xl font-bold text-wegs-text">Recent Orders</h2>
            <RouterLink
              to="/staff/orders"
              class="inline-flex items-center gap-1 text-xs font-semibold text-wegs-accent hover:text-wegs-accent-hover"
            >
              <span>View all</span>
              <ArrowRight class="h-3.5 w-3.5" />
            </RouterLink>
          </div>

          <p v-if="recentOrders.length === 0" class="py-6 text-center text-sm text-wegs-muted">
            No completed orders yet.
          </p>
          <ul v-else class="divide-y divide-wegs-border">
            <li
              v-for="order in recentOrders"
              :key="order.id"
              class="flex items-center justify-between py-3 text-sm"
            >
              <div class="min-w-0">
                <RouterLink
                  :to="{ name: 'staff-order-receipt', params: { id: order.id } }"
                  class="font-mono font-semibold text-wegs-text hover:text-wegs-accent"
                >
                  #{{ order.id }}
                </RouterLink>
                <p class="text-xs text-wegs-muted">{{ formatTime(order.created_at) }}</p>
              </div>
              <span class="font-bold text-wegs-text tabular-nums">
                {{ formatCentavos(order.total_centavos) }}
              </span>
            </li>
          </ul>
        </section>
      </div>
    </template>
  </div>
</template>
