<script setup lang="ts">
import { computed, ref } from 'vue'
import { Banknote, Minus, Plus, Smartphone, Trash2 } from 'lucide-vue-next'
import { calculateOrderTotalCentavos, formatCentavos, pesosToCentavos } from '@/lib/money'
import type { PaymentMethod, Product } from '@/types'

const props = defineProps<{
  items: Array<{ product: Product; qty: number }>
  submitting: boolean
  errorMessage: string | null
}>()

const emit = defineEmits<{
  increment: [productId: string]
  decrement: [productId: string]
  remove: [productId: string]
  clear: []
  submit: [
    payload: {
      payment_method: PaymentMethod
      reference: string | null
      cash_received_centavos: number | null
    },
  ]
}>()

const paymentMethod = ref<PaymentMethod>('cash')
const cashReceivedPesos = ref<number | ''>('')
const reference = ref('')

const totalCentavos = computed(() =>
  calculateOrderTotalCentavos(
    props.items.map((item) => ({
      price_centavos: item.product.price_centavos,
      qty: item.qty,
    })),
  ),
)

const cashReceivedCentavos = computed(() => {
  if (cashReceivedPesos.value === '' || !Number.isFinite(Number(cashReceivedPesos.value))) {
    return null
  }
  return pesosToCentavos(Number(cashReceivedPesos.value))
})

const changeCentavos = computed(() => {
  if (paymentMethod.value !== 'cash' || cashReceivedCentavos.value === null) return null
  return cashReceivedCentavos.value - totalCentavos.value
})

const canSubmit = computed(() => {
  if (props.items.length === 0 || props.submitting) return false
  if (paymentMethod.value === 'cash') {
    return cashReceivedCentavos.value !== null && cashReceivedCentavos.value >= totalCentavos.value
  }
  return reference.value.trim().length > 0
})

function setQuickCash(pesos: number) {
  cashReceivedPesos.value = pesos
}

function handlePlaceOrder() {
  if (!canSubmit.value) return
  emit('submit', {
    payment_method: paymentMethod.value,
    reference: paymentMethod.value === 'online' ? reference.value.trim() : null,
    cash_received_centavos: paymentMethod.value === 'cash' ? cashReceivedCentavos.value : null,
  })
}
</script>

<template>
  <aside
    class="flex flex-col gap-5 rounded-3xl border border-wegs-border bg-wegs-surface p-5 lg:sticky lg:top-6"
  >
    <div class="flex items-center justify-between">
      <h2 class="font-display text-2xl font-bold text-wegs-text">Current Order</h2>
      <button
        v-if="items.length > 0"
        type="button"
        class="text-xs font-semibold text-wegs-muted hover:text-red-300"
        @click="emit('clear')"
      >
        Clear
      </button>
    </div>

    <div
      v-if="items.length === 0"
      class="rounded-2xl border border-dashed border-wegs-border py-10 text-center text-sm text-wegs-muted"
    >
      Tap products to add them to the order.
    </div>

    <div v-else class="max-h-64 space-y-2.5 overflow-y-auto pr-1">
      <div
        v-for="entry in items"
        :key="entry.product.id"
        class="flex items-center justify-between gap-2 rounded-2xl border border-wegs-border bg-wegs-bg p-3"
      >
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-wegs-text">{{ entry.product.name }}</p>
          <p class="text-xs text-wegs-muted tabular-nums">
            {{ formatCentavos(entry.product.price_centavos) }} each
          </p>
        </div>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-wegs-surface-elevated text-wegs-text hover:bg-wegs-accent hover:text-wegs-bg"
            aria-label="Decrease quantity"
            @click="emit('decrement', entry.product.id)"
          >
            <Minus class="h-3.5 w-3.5" />
          </button>
          <span class="w-6 text-center text-sm font-bold tabular-nums">{{ entry.qty }}</span>
          <button
            type="button"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-wegs-surface-elevated text-wegs-text hover:bg-wegs-accent hover:text-wegs-bg"
            aria-label="Increase quantity"
            @click="emit('increment', entry.product.id)"
          >
            <Plus class="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            class="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg text-wegs-muted hover:text-red-300"
            aria-label="Remove item"
            @click="emit('remove', entry.product.id)"
          >
            <Trash2 class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>

    <div class="space-y-4 border-t border-wegs-border pt-4">
      <div class="flex items-baseline justify-between">
        <span class="text-sm font-medium text-wegs-muted">Total</span>
        <span class="font-display text-3xl font-bold text-wegs-text tabular-nums">
          {{ formatCentavos(totalCentavos) }}
        </span>
      </div>

      <div class="grid grid-cols-2 gap-2">
        <button
          type="button"
          :class="[
            'inline-flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition-colors',
            paymentMethod === 'cash'
              ? 'border-wegs-accent bg-wegs-accent text-wegs-bg'
              : 'border-wegs-border bg-wegs-bg text-wegs-muted hover:text-wegs-text',
          ]"
          @click="paymentMethod = 'cash'"
        >
          <Banknote class="h-4 w-4" />
          <span>Cash</span>
        </button>
        <button
          type="button"
          :class="[
            'inline-flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition-colors',
            paymentMethod === 'online'
              ? 'border-wegs-accent bg-wegs-accent text-wegs-bg'
              : 'border-wegs-border bg-wegs-bg text-wegs-muted hover:text-wegs-text',
          ]"
          @click="paymentMethod = 'online'"
        >
          <Smartphone class="h-4 w-4" />
          <span>Online</span>
        </button>
      </div>

      <div v-if="paymentMethod === 'cash'" class="space-y-2.5">
        <label for="pos-cash" class="block text-xs font-semibold text-wegs-text">
          Cash Received (₱)
        </label>
        <input
          id="pos-cash"
          v-model="cashReceivedPesos"
          type="number"
          min="0"
          step="0.01"
          placeholder="0.00"
          class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-base font-semibold text-wegs-text tabular-nums focus:border-wegs-accent focus:outline-none"
        />
        <div class="flex flex-wrap gap-1.5">
          <button
            type="button"
            class="rounded-lg border border-wegs-border bg-wegs-bg px-2.5 py-1 text-xs font-semibold text-wegs-text hover:border-wegs-accent"
            @click="setQuickCash(totalCentavos / 100)"
          >
            Exact
          </button>
          <button
            v-for="amount in [100, 200, 500, 1000]"
            :key="amount"
            type="button"
            class="rounded-lg border border-wegs-border bg-wegs-bg px-2.5 py-1 text-xs font-semibold text-wegs-muted hover:border-wegs-accent hover:text-wegs-text"
            @click="setQuickCash(amount)"
          >
            ₱{{ amount }}
          </button>
        </div>

        <div
          v-if="changeCentavos !== null"
          class="flex items-center justify-between rounded-xl bg-wegs-bg px-3.5 py-2.5 text-sm"
        >
          <span class="text-wegs-muted">Change</span>
          <span
            :class="[
              'font-bold tabular-nums',
              changeCentavos < 0 ? 'text-red-400' : 'text-emerald-400',
            ]"
          >
            {{ changeCentavos < 0 ? 'Insufficient' : formatCentavos(changeCentavos) }}
          </span>
        </div>
      </div>

      <div v-else class="space-y-1.5">
        <label for="pos-ref" class="block text-xs font-semibold text-wegs-text">
          Reference Number
        </label>
        <input
          id="pos-ref"
          v-model="reference"
          type="text"
          placeholder="e.g. GCASH-123456"
          class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
        />
      </div>

      <p
        v-if="errorMessage"
        class="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-300"
        role="alert"
      >
        {{ errorMessage }}
      </p>

      <button
        type="button"
        :disabled="!canSubmit"
        class="w-full rounded-2xl bg-wegs-accent py-3.5 text-base font-bold text-wegs-bg transition-colors hover:bg-wegs-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        @click="handlePlaceOrder"
      >
        {{ submitting ? 'Placing Order...' : 'Place Order' }}
      </button>
    </div>
  </aside>
</template>
