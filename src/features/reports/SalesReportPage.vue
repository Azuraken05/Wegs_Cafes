<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Download } from 'lucide-vue-next'
import StateCard from '@/components/StateCard.vue'
import { exportSalesCsv } from '@/lib/export'
import { formatCentavos } from '@/lib/money'
import { repositories } from '@/repositories'
import type { Order } from '@/types'
import MonthlySalesChart from './MonthlySalesChart.vue'

const orders = ref<Order[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)
const fromDate = ref('')
const toDate = ref('')

const filteredOrders = computed(() => {
  return orders.value.filter((order) => {
    const day = order.created_at.slice(0, 10)
    if (fromDate.value && day < fromDate.value) return false
    if (toDate.value && day > toDate.value) return false
    return true
  })
})

const totalSalesCentavos = computed(() =>
  filteredOrders.value.reduce((sum, o) => sum + o.total_centavos, 0),
)
const cashTotalCentavos = computed(() =>
  filteredOrders.value
    .filter((o) => o.payment_method === 'cash')
    .reduce((sum, o) => sum + o.total_centavos, 0),
)
const onlineTotalCentavos = computed(() =>
  filteredOrders.value
    .filter((o) => o.payment_method === 'online')
    .reduce((sum, o) => sum + o.total_centavos, 0),
)

function clearFilters() {
  fromDate.value = ''
  toDate.value = ''
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

async function loadOrders() {
  loading.value = true
  errorMessage.value = null
  try {
    orders.value = await repositories.orders.list({ includeDeleted: false })
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Unable to load sales report.'
  } finally {
    loading.value = false
  }
}

onMounted(loadOrders)
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div class="space-y-1">
        <h1 class="font-display text-3xl font-bold text-wegs-text">Sales Report</h1>
        <p class="text-sm text-wegs-muted">Completed orders only. Totals match the table below.</p>
      </div>

      <button
        type="button"
        :disabled="filteredOrders.length === 0"
        class="inline-flex items-center gap-2 rounded-xl bg-wegs-accent px-4 py-2.5 text-sm font-semibold text-wegs-bg hover:bg-wegs-accent-hover disabled:opacity-50"
        @click="exportSalesCsv(filteredOrders)"
      >
        <Download class="h-4 w-4" />
        <span>Export CSV</span>
      </button>
    </header>

    <div
      class="flex flex-wrap items-end gap-3 rounded-2xl border border-wegs-border bg-wegs-surface p-4"
    >
      <label class="space-y-1 text-xs">
        <span class="font-semibold text-wegs-muted">From</span>
        <input
          v-model="fromDate"
          type="date"
          class="block rounded-xl border border-wegs-border bg-wegs-bg px-3 py-2 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
        />
      </label>
      <label class="space-y-1 text-xs">
        <span class="font-semibold text-wegs-muted">To</span>
        <input
          v-model="toDate"
          type="date"
          class="block rounded-xl border border-wegs-border bg-wegs-bg px-3 py-2 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
        />
      </label>
      <button
        v-if="fromDate || toDate"
        type="button"
        class="rounded-xl border border-wegs-border px-3.5 py-2 text-xs font-semibold text-wegs-muted hover:text-wegs-text"
        @click="clearFilters"
      >
        Clear
      </button>
    </div>

    <StateCard v-if="loading" variant="loading" title="Loading sales report..." />
    <StateCard
      v-else-if="errorMessage"
      variant="error"
      title="Failed to load sales report"
      :description="errorMessage"
      retryable
      @retry="loadOrders"
    />

    <template v-else>
      <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-2xl border border-wegs-border bg-wegs-surface p-5">
          <p class="text-xs font-semibold text-wegs-muted uppercase">Total Sales</p>
          <p class="mt-1 font-display text-2xl font-bold text-wegs-text tabular-nums">
            {{ formatCentavos(totalSalesCentavos) }}
          </p>
        </div>
        <div class="rounded-2xl border border-wegs-border bg-wegs-surface p-5">
          <p class="text-xs font-semibold text-wegs-muted uppercase">Orders</p>
          <p class="mt-1 font-display text-2xl font-bold text-wegs-text tabular-nums">
            {{ filteredOrders.length }}
          </p>
        </div>
        <div class="rounded-2xl border border-wegs-border bg-wegs-surface p-5">
          <p class="text-xs font-semibold text-wegs-muted uppercase">Cash</p>
          <p class="mt-1 font-display text-2xl font-bold text-wegs-text tabular-nums">
            {{ formatCentavos(cashTotalCentavos) }}
          </p>
        </div>
        <div class="rounded-2xl border border-wegs-border bg-wegs-surface p-5">
          <p class="text-xs font-semibold text-wegs-muted uppercase">Online</p>
          <p class="mt-1 font-display text-2xl font-bold text-wegs-text tabular-nums">
            {{ formatCentavos(onlineTotalCentavos) }}
          </p>
        </div>
      </section>

      <MonthlySalesChart :orders="filteredOrders" />

      <StateCard
        v-if="filteredOrders.length === 0"
        variant="empty"
        title="No orders in this date range"
        description="Try broadening or clearing your date filters."
      />

      <div v-else class="overflow-x-auto rounded-2xl border border-wegs-border bg-wegs-surface">
        <table class="w-full min-w-[640px] text-left text-sm">
          <thead class="border-b border-wegs-border text-xs font-semibold text-wegs-muted uppercase">
            <tr>
              <th class="px-5 py-3.5">Order ID</th>
              <th class="px-5 py-3.5">Date</th>
              <th class="px-5 py-3.5">Payment</th>
              <th class="px-5 py-3.5">Items</th>
              <th class="px-5 py-3.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-wegs-border">
            <tr v-for="order in filteredOrders" :key="order.id" class="hover:bg-wegs-surface-elevated/50">
              <td class="px-5 py-3.5 font-mono font-semibold">
                <RouterLink
                  :to="{ name: 'staff-order-receipt', params: { id: order.id } }"
                  class="text-wegs-accent hover:underline"
                >
                  #{{ order.id }}
                </RouterLink>
              </td>
              <td class="px-5 py-3.5 whitespace-nowrap text-xs text-wegs-muted">
                {{ formatDate(order.created_at) }}
              </td>
              <td class="px-5 py-3.5 text-xs font-semibold uppercase text-wegs-text">
                {{ order.payment_method }}
              </td>
              <td class="px-5 py-3.5 text-wegs-muted">
                {{ order.items.map((i) => `${i.qty}× ${i.name}`).join(', ') }}
              </td>
              <td class="px-5 py-3.5 text-right font-bold tabular-nums text-wegs-text">
                {{ formatCentavos(order.total_centavos) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>
