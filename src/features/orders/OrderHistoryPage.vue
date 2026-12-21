<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Pencil, ReceiptText, Search, Trash2 } from 'lucide-vue-next'
import StateCard from '@/components/StateCard.vue'
import { formatCentavos } from '@/lib/money'
import { repositories } from '@/repositories'
import type { Order, OrderStatus, Product } from '@/types'
import DeleteOrderModal from './DeleteOrderModal.vue'
import EditOrderModal from './EditOrderModal.vue'

const orders = ref<Order[]>([])
const products = ref<Product[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

const searchQuery = ref('')
const statusFilter = ref<'all' | OrderStatus>('all')
const editingOrder = ref<Order | null>(null)
const deletingOrder = ref<Order | null>(null)

const filteredOrders = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return orders.value.filter((order) => {
    const matchStatus = statusFilter.value === 'all' || order.status === statusFilter.value
    const matchSearch =
      q.length === 0 ||
      order.id.toLowerCase().includes(q) ||
      (order.reference ?? '').toLowerCase().includes(q) ||
      order.items.some((item) => item.name.toLowerCase().includes(q))
    return matchStatus && matchSearch
  })
})

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

async function loadData() {
  loading.value = true
  errorMessage.value = null
  try {
    const [orderList, productList] = await Promise.all([
      repositories.orders.list({ includeDeleted: true }),
      repositories.products.list({ includeHidden: true }),
    ])
    orders.value = orderList
    products.value = productList
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Unable to load orders.'
  } finally {
    loading.value = false
  }
}

async function handleSaved() {
  editingOrder.value = null
  deletingOrder.value = null
  await loadData()
}

onMounted(loadData)
</script>

<template>
  <div class="space-y-6">
    <header class="space-y-1">
      <h1 class="font-display text-3xl font-bold text-wegs-text">Order History</h1>
      <p class="text-sm text-wegs-muted">
        View receipts, edit orders with a reason, or soft-delete while keeping an audit trail.
      </p>
    </header>

    <div
      class="flex flex-col gap-3 rounded-2xl border border-wegs-border bg-wegs-surface p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <label class="relative block w-full sm:max-w-xs">
        <span class="sr-only">Search orders</span>
        <Search
          class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-wegs-muted"
        />
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search order ID, item, reference..."
          class="w-full rounded-xl border border-wegs-border bg-wegs-bg py-2 pr-3 pl-9 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
        />
      </label>

      <select
        v-model="statusFilter"
        aria-label="Filter by status"
        class="rounded-xl border border-wegs-border bg-wegs-bg px-3 py-2 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
      >
        <option value="all">All orders</option>
        <option value="completed">Completed</option>
        <option value="deleted">Deleted</option>
      </select>
    </div>

    <StateCard v-if="loading" variant="loading" title="Loading orders..." />
    <StateCard
      v-else-if="errorMessage"
      variant="error"
      title="Failed to load orders"
      :description="errorMessage"
      retryable
      @retry="loadData"
    />
    <StateCard
      v-else-if="filteredOrders.length === 0"
      variant="empty"
      title="No matching orders"
      description="Orders placed from the POS will appear here."
    />

    <div v-else class="space-y-3">
      <article
        v-for="order in filteredOrders"
        :key="order.id"
        class="space-y-3 rounded-2xl border border-wegs-border bg-wegs-surface p-5"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-sm font-bold text-wegs-text">#{{ order.id }}</span>
              <span
                :class="[
                  'rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase',
                  order.status === 'deleted'
                    ? 'bg-red-500/15 text-red-400'
                    : 'bg-emerald-500/15 text-emerald-400',
                ]"
              >
                {{ order.status }}
              </span>
              <span class="text-xs text-wegs-muted">{{ formatDate(order.created_at) }}</span>
            </div>
            <p class="text-sm text-wegs-muted">
              {{ order.items.map((i) => `${i.qty}× ${i.name}`).join(', ') }}
            </p>
          </div>

          <div class="text-right">
            <p class="font-display text-xl font-bold text-wegs-text tabular-nums">
              {{ formatCentavos(order.total_centavos) }}
            </p>
            <p class="text-xs text-wegs-muted uppercase">
              {{ order.payment_method }}
              <span v-if="order.reference" class="font-mono">· {{ order.reference }}</span>
            </p>
          </div>
        </div>

        <p v-if="order.edited_at" class="text-xs text-amber-300">
          Edited by {{ order.edited_by_name }} ({{ formatDate(order.edited_at) }}) —
          {{ order.edit_reason }}
        </p>
        <p v-if="order.deleted_at" class="text-xs text-red-300">
          Deleted by {{ order.deleted_by_name }} ({{ formatDate(order.deleted_at) }}) —
          {{ order.delete_reason }}
        </p>

        <div class="flex flex-wrap justify-end gap-2 border-t border-wegs-border pt-3">
          <RouterLink
            :to="{ name: 'staff-order-receipt', params: { id: order.id } }"
            class="inline-flex items-center gap-1.5 rounded-xl border border-wegs-border px-3 py-1.5 text-xs font-semibold text-wegs-text hover:border-wegs-accent"
          >
            <ReceiptText class="h-3.5 w-3.5" />
            <span>Receipt</span>
          </RouterLink>
          <button
            v-if="order.status !== 'deleted'"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-xl bg-wegs-accent/15 px-3 py-1.5 text-xs font-semibold text-wegs-accent hover:bg-wegs-accent hover:text-wegs-bg"
            @click="editingOrder = order"
          >
            <Pencil class="h-3.5 w-3.5" />
            <span>Edit</span>
          </button>
          <button
            v-if="order.status !== 'deleted'"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-xl border border-wegs-border px-3 py-1.5 text-xs font-semibold text-wegs-muted hover:border-red-500/40 hover:text-red-300"
            @click="deletingOrder = order"
          >
            <Trash2 class="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </article>
    </div>

    <EditOrderModal
      v-if="editingOrder"
      :order="editingOrder"
      :products="products"
      @close="editingOrder = null"
      @saved="handleSaved"
    />

    <DeleteOrderModal
      v-if="deletingOrder"
      :order="deletingOrder"
      @close="deletingOrder = null"
      @saved="handleSaved"
    />
  </div>
</template>
