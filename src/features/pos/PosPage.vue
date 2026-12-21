<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Coffee, Search, UtensilsCrossed } from 'lucide-vue-next'
import StateCard from '@/components/StateCard.vue'
import { InsufficientStockError } from '@/lib/inventory'
import { formatCentavos } from '@/lib/money'
import { repositories } from '@/repositories'
import { useAuthStore } from '@/stores/auth'
import type { PaymentMethod, Product } from '@/types'
import PosCartPanel from './PosCartPanel.vue'

const auth = useAuthStore()
const router = useRouter()

const products = ref<Product[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)
const cartError = ref<string | null>(null)
const submitting = ref(false)

const selectedCategory = ref('All')
const searchQuery = ref('')
const cart = ref<Array<{ product: Product; qty: number }>>([])

const categories = computed(() => {
  const unique = new Set(products.value.map((p) => p.category))
  return ['All', ...Array.from(unique).sort()]
})

const filteredProducts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return products.value.filter((p) => {
    const matchCat = selectedCategory.value === 'All' || p.category === selectedCategory.value
    const matchSearch =
      q.length === 0 || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    return matchCat && matchSearch
  })
})

function addToCart(product: Product) {
  if (product.status !== 'available') return
  cartError.value = null
  const existing = cart.value.find((item) => item.product.id === product.id)
  if (existing) {
    existing.qty += 1
  } else {
    cart.value.push({ product, qty: 1 })
  }
}

function increment(productId: string) {
  const item = cart.value.find((c) => c.product.id === productId)
  if (item) item.qty += 1
}

function decrement(productId: string) {
  const index = cart.value.findIndex((c) => c.product.id === productId)
  if (index === -1) return
  const item = cart.value[index]!
  if (item.qty <= 1) {
    cart.value.splice(index, 1)
  } else {
    item.qty -= 1
  }
}

function removeItem(productId: string) {
  cart.value = cart.value.filter((c) => c.product.id !== productId)
}

function clearCart() {
  cart.value = []
  cartError.value = null
}

async function handleSubmitOrder(payload: {
  payment_method: PaymentMethod
  reference: string | null
  cash_received_centavos: number | null
}) {
  submitting.value = true
  cartError.value = null
  try {
    const order = await repositories.orders.create({
      user_id: auth.user?.id ?? 'usr_staff_1',
      payment_method: payload.payment_method,
      reference: payload.reference,
      cash_received_centavos: payload.cash_received_centavos,
      items: cart.value.map((entry) => ({
        product_id: entry.product.id,
        qty: entry.qty,
      })),
    })
    cart.value = []
    await router.push({ name: 'staff-order-receipt', params: { id: order.id } })
  } catch (err) {
    if (err instanceof InsufficientStockError) {
      cartError.value = err.message
    } else {
      cartError.value = err instanceof Error ? err.message : 'Unable to place order.'
    }
  } finally {
    submitting.value = false
  }
}

async function loadProducts() {
  loading.value = true
  errorMessage.value = null
  try {
    products.value = await repositories.products.list()
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Unable to load products.'
  } finally {
    loading.value = false
  }
}

onMounted(loadProducts)
</script>

<template>
  <div class="space-y-6">
    <header class="space-y-1">
      <h1 class="font-display text-3xl font-bold text-wegs-text">POS / New Order</h1>
      <p class="text-sm text-wegs-muted">Select items, choose payment, and issue a receipt.</p>
    </header>

    <div class="grid items-start gap-6 lg:grid-cols-3">
      <div class="space-y-4 lg:col-span-2">
        <div
          class="flex flex-col gap-3 rounded-2xl border border-wegs-border bg-wegs-surface p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div class="flex flex-wrap gap-2">
            <button
              v-for="cat in categories"
              :key="cat"
              type="button"
              :class="[
                'rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors',
                selectedCategory === cat
                  ? 'bg-wegs-accent text-wegs-bg'
                  : 'bg-wegs-surface-elevated text-wegs-muted hover:text-wegs-text',
              ]"
              @click="selectedCategory = cat"
            >
              {{ cat }}
            </button>
          </div>

          <label class="relative block w-full sm:w-56">
            <span class="sr-only">Search products</span>
            <Search
              class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-wegs-muted"
            />
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Search..."
              class="w-full rounded-xl border border-wegs-border bg-wegs-bg py-2 pr-3 pl-9 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
            />
          </label>
        </div>

        <StateCard v-if="loading" variant="loading" title="Loading products..." />
        <StateCard
          v-else-if="errorMessage"
          variant="error"
          title="Could not load products"
          :description="errorMessage"
          retryable
          @retry="loadProducts"
        />
        <StateCard
          v-else-if="filteredProducts.length === 0"
          variant="empty"
          title="No products found"
          description="Try a different category or search query."
        />

        <div v-else class="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
          <button
            v-for="product in filteredProducts"
            :key="product.id"
            type="button"
            :disabled="product.status !== 'available'"
            :class="[
              'flex flex-col items-start gap-3 rounded-2xl border p-4 text-left transition-all',
              product.status === 'available'
                ? 'border-wegs-border bg-wegs-surface hover:border-wegs-accent active:scale-[0.98]'
                : 'cursor-not-allowed border-wegs-border bg-wegs-surface/50 opacity-60',
            ]"
            @click="addToCart(product)"
          >
            <div class="flex w-full items-start justify-between gap-2">
              <div
                class="flex h-10 w-10 items-center justify-center rounded-xl bg-wegs-surface-elevated text-wegs-accent"
              >
                <UtensilsCrossed v-if="product.category.toLowerCase() === 'food'" class="h-5 w-5" />
                <Coffee v-else class="h-5 w-5" />
              </div>
              <span
                v-if="product.status === 'out_of_stock'"
                class="rounded-full bg-red-500/90 px-2 py-0.5 text-[10px] font-bold text-white"
              >
                Out
              </span>
            </div>

            <div class="space-y-0.5">
              <p class="font-display text-base font-semibold text-wegs-text leading-snug">
                {{ product.name }}
              </p>
              <p class="text-sm font-bold text-wegs-accent tabular-nums">
                {{ formatCentavos(product.price_centavos) }}
              </p>
            </div>
          </button>
        </div>
      </div>

      <PosCartPanel
        :items="cart"
        :submitting="submitting"
        :error-message="cartError"
        @increment="increment"
        @decrement="decrement"
        @remove="removeItem"
        @clear="clearCart"
        @submit="handleSubmitOrder"
      />
    </div>
  </div>
</template>
