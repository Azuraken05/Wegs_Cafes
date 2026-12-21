<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, Printer, ShoppingBag } from 'lucide-vue-next'
import StateCard from '@/components/StateCard.vue'
import WegsLogo from '@/components/WegsLogo.vue'
import { formatCentavos } from '@/lib/money'
import { repositories } from '@/repositories'
import type { Order } from '@/types'

const route = useRoute()
const order = ref<Order | null>(null)
const loading = ref(true)
const errorMessage = ref<string | null>(null)

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function handlePrint() {
  window.print()
}

async function loadOrder() {
  loading.value = true
  errorMessage.value = null
  try {
    order.value = await repositories.orders.getById(String(route.params.id))
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to load receipt.'
  } finally {
    loading.value = false
  }
}

onMounted(loadOrder)
</script>

<template>
  <div class="mx-auto max-w-xl space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3 print:hidden">
      <RouterLink
        to="/staff/orders"
        class="inline-flex items-center gap-1.5 text-sm font-semibold text-wegs-muted hover:text-wegs-text"
      >
        <ArrowLeft class="h-4 w-4" />
        <span>Order History</span>
      </RouterLink>

      <div class="flex items-center gap-2">
        <button
          v-if="order"
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl border border-wegs-border bg-wegs-surface px-4 py-2 text-sm font-semibold text-wegs-text hover:border-wegs-accent"
          @click="handlePrint"
        >
          <Printer class="h-4 w-4" />
          <span>Print</span>
        </button>
        <RouterLink
          to="/staff/pos"
          class="inline-flex items-center gap-1.5 rounded-xl bg-wegs-accent px-4 py-2 text-sm font-semibold text-wegs-bg hover:bg-wegs-accent-hover"
        >
          <ShoppingBag class="h-4 w-4" />
          <span>New Order</span>
        </RouterLink>
      </div>
    </div>

    <StateCard v-if="loading" variant="loading" title="Loading receipt..." />
    <StateCard
      v-else-if="errorMessage"
      variant="error"
      title="Could not load receipt"
      :description="errorMessage"
      retryable
      @retry="loadOrder"
    />
    <StateCard
      v-else-if="!order"
      variant="empty"
      title="Order not found"
      description="This receipt does not exist or may have been removed."
    />

    <article
      v-else
      class="space-y-6 rounded-3xl border border-wegs-border bg-wegs-surface p-7 shadow-xl"
    >
      <header class="flex flex-col items-center gap-3 border-b border-dashed border-wegs-border pb-6 text-center">
        <WegsLogo size="md" />
        <div class="space-y-1">
          <p class="font-mono text-xs text-wegs-muted">Order #{{ order.id }}</p>
          <p class="text-xs text-wegs-muted">{{ formatDate(order.created_at) }}</p>
        </div>
        <span
          :class="[
            'rounded-full px-3 py-0.5 text-xs font-semibold uppercase',
            order.status === 'deleted'
              ? 'bg-red-500/15 text-red-400'
              : 'bg-emerald-500/15 text-emerald-400',
          ]"
        >
          {{ order.status }}
        </span>
      </header>

      <table class="w-full text-sm">
        <thead class="border-b border-wegs-border text-xs text-wegs-muted uppercase">
          <tr>
            <th class="pb-2 text-left">Item</th>
            <th class="pb-2 text-center">Qty</th>
            <th class="pb-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-wegs-border/60">
          <tr v-for="item in order.items" :key="item.id">
            <td class="py-3">
              <p class="font-semibold text-wegs-text">{{ item.name }}</p>
              <p class="text-xs text-wegs-muted tabular-nums">
                {{ formatCentavos(item.price_centavos) }} each
              </p>
            </td>
            <td class="py-3 text-center tabular-nums text-wegs-text">{{ item.qty }}</td>
            <td class="py-3 text-right font-semibold tabular-nums text-wegs-text">
              {{ formatCentavos(item.price_centavos * item.qty) }}
            </td>
          </tr>
        </tbody>
      </table>

      <div class="space-y-2 border-t border-dashed border-wegs-border pt-4 text-sm">
        <div class="flex justify-between text-base font-bold text-wegs-text">
          <span>Total</span>
          <span class="tabular-nums">{{ formatCentavos(order.total_centavos) }}</span>
        </div>

        <div class="flex justify-between text-wegs-muted">
          <span>Payment</span>
          <span class="font-semibold text-wegs-text uppercase">{{ order.payment_method }}</span>
        </div>

        <div v-if="order.payment_method === 'online' && order.reference" class="flex justify-between text-wegs-muted">
          <span>Reference</span>
          <span class="font-mono text-wegs-text">{{ order.reference }}</span>
        </div>

        <template v-if="order.payment_method === 'cash' && order.cash_received_centavos !== null">
          <div class="flex justify-between text-wegs-muted">
            <span>Cash Received</span>
            <span class="tabular-nums text-wegs-text">{{ formatCentavos(order.cash_received_centavos) }}</span>
          </div>
          <div class="flex justify-between text-wegs-muted">
            <span>Change</span>
            <span class="tabular-nums text-emerald-400">
              {{ formatCentavos(order.change_centavos ?? 0) }}
            </span>
          </div>
        </template>
      </div>

      <div
        v-if="order.edited_at"
        class="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200"
      >
        <p class="font-semibold">Edited by {{ order.edited_by_name }} ({{ formatDate(order.edited_at) }})</p>
        <p class="mt-0.5 text-amber-300/90">Reason: {{ order.edit_reason }}</p>
      </div>

      <div
        v-if="order.deleted_at"
        class="rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-200"
      >
        <p class="font-semibold">Deleted by {{ order.deleted_by_name }} ({{ formatDate(order.deleted_at) }})</p>
        <p class="mt-0.5 text-red-300/90">Reason: {{ order.delete_reason }}</p>
      </div>

      <footer class="border-t border-wegs-border pt-4 text-center text-xs text-wegs-muted">
        Thank you for visiting Wegs!
      </footer>
    </article>
  </div>
</template>
