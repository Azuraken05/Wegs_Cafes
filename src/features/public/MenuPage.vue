<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Search } from 'lucide-vue-next'
import StateCard from '@/components/StateCard.vue'
import { repositories } from '@/repositories'
import type { Product } from '@/types'
import ProductCard from './ProductCard.vue'

const products = ref<Product[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)
const selectedCategory = ref('All')
const searchQuery = ref('')

const categories = computed(() => {
  const unique = new Set(products.value.map((p) => p.category))
  return ['All', ...Array.from(unique).sort()]
})

const filteredProducts = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  return products.value.filter((product) => {
    const matchesCategory =
      selectedCategory.value === 'All' || product.category === selectedCategory.value
    const matchesSearch =
      query.length === 0 ||
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  })
})

async function loadMenu() {
  loading.value = true
  errorMessage.value = null
  try {
    products.value = await repositories.products.list()
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Unable to load the menu.'
  } finally {
    loading.value = false
  }
}

onMounted(loadMenu)
</script>

<template>
  <div class="space-y-8">
    <header class="space-y-2">
      <span
        class="inline-flex items-center rounded-full bg-wegs-accent/15 px-3.5 py-1 text-xs font-semibold text-wegs-accent"
      >
        Freshly Made
      </span>
      <h1 class="font-display text-4xl font-bold tracking-tight text-wegs-text sm:text-5xl">
        Menu
      </h1>
      <p class="text-sm text-wegs-muted sm:text-base">
        Browse our coffee, non-coffee drinks, and food. Prices shown in Philippine Peso (₱).
      </p>
    </header>

    <!-- Search & category pills -->
    <div
      class="flex flex-col gap-4 rounded-2xl border border-wegs-border bg-wegs-surface p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button
          v-for="category in categories"
          :key="category"
          type="button"
          :class="[
            'rounded-xl px-4 py-2 text-sm font-semibold transition-colors',
            selectedCategory === category
              ? 'bg-wegs-accent text-wegs-bg'
              : 'bg-wegs-surface-elevated text-wegs-muted hover:text-wegs-text',
          ]"
          @click="selectedCategory = category"
        >
          {{ category }}
        </button>
      </div>

      <label class="relative block w-full sm:w-64">
        <span class="sr-only">Search menu</span>
        <Search
          class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-wegs-muted"
        />
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search drinks or food..."
          class="w-full rounded-xl border border-wegs-border bg-wegs-bg py-2 pr-3 pl-9 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
        />
      </label>
    </div>

    <!-- Content states -->
    <StateCard
      v-if="loading"
      variant="loading"
      title="Loading menu..."
      description="Pulling our latest drinks and food."
    />
    <StateCard
      v-else-if="errorMessage"
      variant="error"
      title="Failed to load menu"
      :description="errorMessage"
      retryable
      @retry="loadMenu"
    />
    <StateCard
      v-else-if="filteredProducts.length === 0"
      variant="empty"
      title="No matching items"
      description="Try clearing your search or choosing another category."
    />
    <div v-else class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <ProductCard v-for="product in filteredProducts" :key="product.id" :product="product" />
    </div>
  </div>
</template>
