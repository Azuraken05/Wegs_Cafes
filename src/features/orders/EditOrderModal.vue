<script setup lang="ts">
import { computed, ref } from 'vue'
import { Plus, Trash2, X } from 'lucide-vue-next'
import { InsufficientStockError } from '@/lib/inventory'
import { calculateOrderTotalCentavos, formatCentavos, pesosToCentavos } from '@/lib/money'
import { repositories } from '@/repositories'
import { useAuthStore } from '@/stores/auth'
import type { Order, PaymentMethod, Product } from '@/types'

const props = defineProps<{
  order: Order
  products: Product[]
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const auth = useAuthStore()

const items = ref(
  props.order.items.map((item) => ({
    product_id: item.product_id,
    qty: item.qty,
  })),
)
const paymentMethod = ref<PaymentMethod>(props.order.payment_method)
const reference = ref(props.order.reference ?? '')
const cashPesos = ref<number | ''>(
  props.order.cash_received_centavos !== null ? props.order.cash_received_centavos / 100 : '',
)
const reason = ref('')
const errorMessage = ref<string | null>(null)
const saving = ref(false)

const productMap = computed(() => new Map(props.products.map((p) => [p.id, p])))

const totalCentavos = computed(() =>
  calculateOrderTotalCentavos(
    items.value.map((i) => ({
      price_centavos: productMap.value.get(i.product_id)?.price_centavos ?? 0,
      qty: Number(i.qty) || 0,
    })),
  ),
)

function addItem() {
  const first = props.products[0]
  if (!first) return
  items.value.push({ product_id: first.id, qty: 1 })
}

function removeItem(index: number) {
  items.value.splice(index, 1)
}

async function handleSave() {
  errorMessage.value = null
  saving.value = true
  try {
    await repositories.orders.edit({
      order_id: props.order.id,
      items: items.value.map((i) => ({ product_id: i.product_id, qty: Number(i.qty) })),
      payment_method: paymentMethod.value,
      reference: paymentMethod.value === 'online' ? reference.value.trim() : null,
      cash_received_centavos:
        paymentMethod.value === 'cash' && cashPesos.value !== ''
          ? pesosToCentavos(Number(cashPesos.value))
          : null,
      edited_by: auth.user?.id ?? 'usr_staff_1',
      edited_by_name: auth.user?.name ?? 'Staff',
      reason: reason.value,
    })
    emit('saved')
  } catch (err) {
    if (err instanceof InsufficientStockError) {
      errorMessage.value = err.message
    } else {
      errorMessage.value = err instanceof Error ? err.message : 'Failed to edit order.'
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Edit Order"
    @click.self="emit('close')"
  >
    <div
      class="w-full max-w-lg space-y-5 rounded-3xl border border-wegs-border bg-wegs-surface p-6 shadow-2xl"
    >
      <div class="flex items-start justify-between">
        <div>
          <h2 class="font-display text-2xl font-bold text-wegs-text">Edit Order</h2>
          <p class="font-mono text-xs text-wegs-muted">#{{ order.id }}</p>
        </div>
        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-xl text-wegs-muted hover:text-wegs-text"
          @click="emit('close')"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <div class="max-h-52 space-y-2 overflow-y-auto pr-1">
        <div
          v-for="(item, index) in items"
          :key="index"
          class="flex items-center gap-2 rounded-xl border border-wegs-border bg-wegs-bg p-2.5"
        >
          <select
            v-model="item.product_id"
            class="min-w-0 flex-1 rounded-lg border border-wegs-border bg-wegs-surface px-3 py-2 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
          >
            <option v-for="p in products" :key="p.id" :value="p.id">
              {{ p.name }} ({{ formatCentavos(p.price_centavos) }})
            </option>
          </select>
          <input
            v-model.number="item.qty"
            type="number"
            min="1"
            class="w-20 rounded-lg border border-wegs-border bg-wegs-surface px-3 py-2 text-sm text-wegs-text tabular-nums focus:border-wegs-accent focus:outline-none"
          />
          <button
            type="button"
            class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-wegs-muted hover:text-red-300"
            @click="removeItem(index)"
          >
            <Trash2 class="h-4 w-4" />
          </button>
        </div>
      </div>

      <div class="flex items-center justify-between">
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-xl border border-wegs-border px-3 py-1.5 text-xs font-semibold text-wegs-text hover:border-wegs-accent"
          @click="addItem"
        >
          <Plus class="h-3.5 w-3.5" />
          <span>Add Item</span>
        </button>
        <p class="text-sm font-bold text-wegs-text tabular-nums">
          New total: {{ formatCentavos(totalCentavos) }}
        </p>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <select
          v-model="paymentMethod"
          class="rounded-xl border border-wegs-border bg-wegs-bg px-3 py-2 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
        >
          <option value="cash">Cash</option>
          <option value="online">Online</option>
        </select>

        <input
          v-if="paymentMethod === 'cash'"
          v-model="cashPesos"
          type="number"
          min="0"
          step="0.01"
          placeholder="Cash received (₱)"
          class="rounded-xl border border-wegs-border bg-wegs-bg px-3 py-2 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
        />
        <input
          v-else
          v-model="reference"
          type="text"
          placeholder="Reference number"
          class="rounded-xl border border-wegs-border bg-wegs-bg px-3 py-2 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
        />
      </div>

      <div class="space-y-1.5">
        <label for="edit-reason" class="block text-xs font-semibold text-wegs-text">
          Reason for edit (required)
        </label>
        <input
          id="edit-reason"
          v-model="reason"
          type="text"
          placeholder="e.g. Customer changed drink order"
          class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
        />
      </div>

      <p
        v-if="errorMessage"
        class="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-300"
        role="alert"
      >
        {{ errorMessage }}
      </p>

      <div class="flex justify-end gap-2">
        <button
          type="button"
          class="rounded-xl border border-wegs-border px-4 py-2.5 text-sm font-semibold text-wegs-muted hover:text-wegs-text"
          @click="emit('close')"
        >
          Cancel
        </button>
        <button
          type="button"
          :disabled="saving"
          class="rounded-xl bg-wegs-accent px-5 py-2.5 text-sm font-semibold text-wegs-bg hover:bg-wegs-accent-hover disabled:opacity-60"
          @click="handleSave"
        >
          {{ saving ? 'Saving...' : 'Save Edit' }}
        </button>
      </div>
    </div>
  </div>
</template>
