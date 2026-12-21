<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Coffee, FlaskConical, Pencil, Plus, Search, Trash2 } from 'lucide-vue-next'
import StateCard from '@/components/StateCard.vue'
import { formatCentavos } from '@/lib/money'
import { repositories } from '@/repositories'
import type { Ingredient, Product, ProductStatus } from '@/types'
import ProductFormModal from './ProductFormModal.vue'
import RecipeEditorModal from './RecipeEditorModal.vue'

const products = ref<Product[]>([])
const ingredients = ref<Ingredient[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

const searchQuery = ref('')
const statusFilter = ref<'all' | ProductStatus>('all')

const showProductModal = ref(false)
const editingProduct = ref<Product | null>(null)
const recipeProduct = ref<Product | null>(null)

const filteredProducts = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  return products.value.filter((p) => {
    const matchSearch =
      query.length === 0 ||
      p.name.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    const matchStatus = statusFilter.value === 'all' || p.status === statusFilter.value
    return matchSearch && matchStatus
  })
})

async function loadData() {
  loading.value = true
  errorMessage.value = null
  try {
    const [prdList, ingList] = await Promise.all([
      repositories.products.list({ includeHidden: true }),
      repositories.ingredients.list(),
    ])
    products.value = prdList
    ingredients.value = ingList
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Unable to load menu items.'
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingProduct.value = null
  showProductModal.value = true
}

function openEdit(product: Product) {
  editingProduct.value = product
  showProductModal.value = true
}

async function handleStatusChange(product: Product, newStatus: ProductStatus) {
  try {
    await repositories.products.update(product.id, { status: newStatus })
    product.status = newStatus
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to update status.'
  }
}

async function handleDelete(product: Product) {
  if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return
  try {
    await repositories.products.remove(product.id)
    await loadData()
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to delete product.'
  }
}

async function handleSaved() {
  showProductModal.value = false
  editingProduct.value = null
  recipeProduct.value = null
  await loadData()
}

onMounted(loadData)
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div class="space-y-1">
        <h1 class="font-display text-3xl font-bold text-wegs-text">Menu Management</h1>
        <p class="text-sm text-wegs-muted">
          Add products, update availability, upload images, and manage ingredient recipes.
        </p>
      </div>

      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-xl bg-wegs-accent px-4 py-2.5 text-sm font-semibold text-wegs-bg transition-colors hover:bg-wegs-accent-hover"
        @click="openCreate"
      >
        <Plus class="h-4 w-4" />
        <span>Add Product</span>
      </button>
    </header>

    <div
      class="flex flex-col gap-3 rounded-2xl border border-wegs-border bg-wegs-surface p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <label class="relative block w-full sm:max-w-xs">
        <span class="sr-only">Search products</span>
        <Search
          class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-wegs-muted"
        />
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search products..."
          class="w-full rounded-xl border border-wegs-border bg-wegs-bg py-2 pr-3 pl-9 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
        />
      </label>

      <select
        v-model="statusFilter"
        aria-label="Filter by status"
        class="rounded-xl border border-wegs-border bg-wegs-bg px-3 py-2 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
      >
        <option value="all">All statuses</option>
        <option value="available">Available</option>
        <option value="out_of_stock">Out of Stock</option>
        <option value="hidden">Hidden</option>
      </select>
    </div>

    <StateCard v-if="loading" variant="loading" title="Loading menu items..." />
    <StateCard
      v-else-if="errorMessage"
      variant="error"
      title="Something went wrong"
      :description="errorMessage"
      retryable
      @retry="loadData"
    />
    <StateCard
      v-else-if="filteredProducts.length === 0"
      variant="empty"
      title="No matching products"
      description="Add a product or adjust your search and filter."
    />

    <div v-else class="overflow-x-auto rounded-2xl border border-wegs-border bg-wegs-surface">
      <table class="w-full min-w-[720px] text-left text-sm">
        <thead class="border-b border-wegs-border text-xs font-semibold text-wegs-muted uppercase">
          <tr>
            <th class="px-5 py-3.5">Product</th>
            <th class="px-5 py-3.5">Category</th>
            <th class="px-5 py-3.5">Price</th>
            <th class="px-5 py-3.5">Status</th>
            <th class="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-wegs-border">
          <tr v-for="item in filteredProducts" :key="item.id" class="hover:bg-wegs-surface-elevated/50">
            <td class="px-5 py-3.5">
              <div class="flex items-center gap-3">
                <img
                  v-if="item.image_url"
                  :src="item.image_url"
                  :alt="item.name"
                  class="h-10 w-10 rounded-xl object-cover"
                />
                <div
                  v-else
                  class="flex h-10 w-10 items-center justify-center rounded-xl bg-wegs-surface-elevated text-wegs-accent"
                >
                  <Coffee class="h-5 w-5" />
                </div>
                <span class="font-semibold text-wegs-text">{{ item.name }}</span>
              </div>
            </td>
            <td class="px-5 py-3.5 text-wegs-muted">{{ item.category }}</td>
            <td class="px-5 py-3.5 font-semibold tabular-nums text-wegs-text">
              {{ formatCentavos(item.price_centavos) }}
            </td>
            <td class="px-5 py-3.5">
              <select
                :value="item.status"
                aria-label="Product status"
                class="rounded-lg border border-wegs-border bg-wegs-bg px-2.5 py-1.5 text-xs font-semibold text-wegs-text focus:border-wegs-accent focus:outline-none"
                @change="handleStatusChange(item, ($event.target as HTMLSelectElement).value as ProductStatus)"
              >
                <option value="available">Available</option>
                <option value="out_of_stock">Out of Stock</option>
                <option value="hidden">Hidden</option>
              </select>
            </td>
            <td class="px-5 py-3.5">
              <div class="flex justify-end gap-2">
                <button
                  type="button"
                  class="inline-flex items-center gap-1 rounded-xl bg-wegs-accent/15 px-3 py-1.5 text-xs font-semibold text-wegs-accent hover:bg-wegs-accent hover:text-wegs-bg"
                  @click="recipeProduct = item"
                >
                  <FlaskConical class="h-3.5 w-3.5" />
                  <span>Recipe</span>
                </button>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 rounded-xl border border-wegs-border px-3 py-1.5 text-xs font-semibold text-wegs-muted hover:text-wegs-text"
                  @click="openEdit(item)"
                >
                  <Pencil class="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  class="inline-flex items-center justify-center rounded-xl border border-wegs-border p-1.5 text-wegs-muted hover:border-red-500/40 hover:text-red-300"
                  aria-label="Delete product"
                  @click="handleDelete(item)"
                >
                  <Trash2 class="h-3.5 w-3.5" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ProductFormModal
      v-if="showProductModal"
      :product="editingProduct"
      @close="showProductModal = false"
      @saved="handleSaved"
    />

    <RecipeEditorModal
      v-if="recipeProduct"
      :product="recipeProduct"
      :ingredients="ingredients"
      @close="recipeProduct = null"
      @saved="handleSaved"
    />
  </div>
</template>
