<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { AlertTriangle, ArrowLeftRight, Pencil, Plus, Search, SlidersHorizontal } from 'lucide-vue-next'
import StateCard from '@/components/StateCard.vue'
import { isLowStock } from '@/lib/inventory'
import { repositories } from '@/repositories'
import type { Ingredient } from '@/types'
import IngredientFormModal from './IngredientFormModal.vue'
import StockAdjustModal from './StockAdjustModal.vue'

const ingredients = ref<Ingredient[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)
const searchQuery = ref('')
const lowStockOnly = ref(false)

const showFormModal = ref(false)
const editingIngredient = ref<Ingredient | null>(null)
const adjustingIngredient = ref<Ingredient | null>(null)

const lowStockCount = computed(() => ingredients.value.filter(isLowStock).length)

const filteredIngredients = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  return ingredients.value.filter((item) => {
    const matchesSearch =
      query.length === 0 ||
      item.name.toLowerCase().includes(query) ||
      item.unit.toLowerCase().includes(query)
    const matchesLow = !lowStockOnly.value || isLowStock(item)
    return matchesSearch && matchesLow
  })
})

async function loadIngredients() {
  loading.value = true
  errorMessage.value = null
  try {
    ingredients.value = await repositories.ingredients.list()
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Unable to load inventory.'
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingIngredient.value = null
  showFormModal.value = true
}

function openEdit(item: Ingredient) {
  editingIngredient.value = item
  showFormModal.value = true
}

async function handleSaved() {
  showFormModal.value = false
  editingIngredient.value = null
  adjustingIngredient.value = null
  await loadIngredients()
}

onMounted(loadIngredients)
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div class="space-y-1">
        <div class="flex items-center gap-3">
          <h1 class="font-display text-3xl font-bold text-wegs-text">Inventory</h1>
          <span
            v-if="lowStockCount > 0"
            class="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300"
          >
            <AlertTriangle class="h-3.5 w-3.5" />
            {{ lowStockCount }} low stock
          </span>
        </div>
        <p class="text-sm text-wegs-muted">Track ingredients, low-stock alerts, and adjustments.</p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <RouterLink
          to="/staff/inventory/movements"
          class="inline-flex items-center gap-2 rounded-xl border border-wegs-border bg-wegs-surface px-4 py-2.5 text-sm font-semibold text-wegs-text transition-colors hover:border-wegs-accent"
        >
          <ArrowLeftRight class="h-4 w-4" />
          <span>Stock Log</span>
        </RouterLink>
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-xl bg-wegs-accent px-4 py-2.5 text-sm font-semibold text-wegs-bg transition-colors hover:bg-wegs-accent-hover"
          @click="openCreate"
        >
          <Plus class="h-4 w-4" />
          <span>Add Ingredient</span>
        </button>
      </div>
    </header>

    <div
      class="flex flex-col gap-3 rounded-2xl border border-wegs-border bg-wegs-surface p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <label class="relative block w-full sm:max-w-xs">
        <span class="sr-only">Search ingredients</span>
        <Search
          class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-wegs-muted"
        />
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search ingredients..."
          class="w-full rounded-xl border border-wegs-border bg-wegs-bg py-2 pr-3 pl-9 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
        />
      </label>

      <button
        type="button"
        :class="[
          'inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors',
          lowStockOnly
            ? 'border-amber-400 bg-amber-500/15 text-amber-300'
            : 'border-wegs-border bg-wegs-bg text-wegs-muted hover:text-wegs-text',
        ]"
        @click="lowStockOnly = !lowStockOnly"
      >
        <AlertTriangle class="h-4 w-4" />
        <span>Low stock only</span>
      </button>
    </div>

    <StateCard v-if="loading" variant="loading" title="Loading inventory..." />
    <StateCard
      v-else-if="errorMessage"
      variant="error"
      title="Failed to load inventory"
      :description="errorMessage"
      retryable
      @retry="loadIngredients"
    />
    <StateCard
      v-else-if="filteredIngredients.length === 0"
      variant="empty"
      title="No matching ingredients"
      description="Try adjusting your search or filter, or add a new ingredient."
    />

    <div v-else class="overflow-x-auto rounded-2xl border border-wegs-border bg-wegs-surface">
      <table class="w-full min-w-[640px] text-left text-sm">
        <thead class="border-b border-wegs-border text-xs font-semibold text-wegs-muted uppercase">
          <tr>
            <th class="px-5 py-3.5">Ingredient</th>
            <th class="px-5 py-3.5">Stock</th>
            <th class="px-5 py-3.5">Low Level</th>
            <th class="px-5 py-3.5">Status</th>
            <th class="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-wegs-border">
          <tr v-for="item in filteredIngredients" :key="item.id" class="hover:bg-wegs-surface-elevated/50">
            <td class="px-5 py-4 font-semibold text-wegs-text">{{ item.name }}</td>
            <td class="px-5 py-4 tabular-nums text-wegs-text">{{ item.stock }} {{ item.unit }}</td>
            <td class="px-5 py-4 tabular-nums text-wegs-muted">
              {{ item.low_level }} {{ item.unit }}
            </td>
            <td class="px-5 py-4">
              <span
                v-if="isLowStock(item)"
                class="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300"
              >
                Low Stock
              </span>
              <span
                v-else
                class="inline-flex items-center rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400"
              >
                OK
              </span>
            </td>
            <td class="px-5 py-4">
              <div class="flex justify-end gap-2">
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 rounded-xl bg-wegs-accent/15 px-3 py-1.5 text-xs font-semibold text-wegs-accent transition-colors hover:bg-wegs-accent hover:text-wegs-bg"
                  @click="adjustingIngredient = item"
                >
                  <SlidersHorizontal class="h-3.5 w-3.5" />
                  <span>Adjust</span>
                </button>
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 rounded-xl border border-wegs-border px-3 py-1.5 text-xs font-semibold text-wegs-muted transition-colors hover:text-wegs-text"
                  @click="openEdit(item)"
                >
                  <Pencil class="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <IngredientFormModal
      v-if="showFormModal"
      :ingredient="editingIngredient"
      @close="showFormModal = false"
      @saved="handleSaved"
    />

    <StockAdjustModal
      v-if="adjustingIngredient"
      :ingredient="adjustingIngredient"
      @close="adjustingIngredient = null"
      @saved="handleSaved"
    />
  </div>
</template>
