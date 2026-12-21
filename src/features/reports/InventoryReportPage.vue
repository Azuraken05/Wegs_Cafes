<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { FileDown, FileSpreadsheet } from 'lucide-vue-next'
import StateCard from '@/components/StateCard.vue'
import { exportInventoryPdf, exportInventoryXlsx } from '@/lib/export'
import { isLowStock } from '@/lib/inventory'
import { repositories } from '@/repositories'
import type { Ingredient } from '@/types'

const ingredients = ref<Ingredient[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

const lowCount = computed(() => ingredients.value.filter(isLowStock).length)
const okCount = computed(() => ingredients.value.length - lowCount.value)

async function loadIngredients() {
  loading.value = true
  errorMessage.value = null
  try {
    ingredients.value = await repositories.ingredients.list()
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Unable to load inventory report.'
  } finally {
    loading.value = false
  }
}

onMounted(loadIngredients)
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div class="space-y-1">
        <h1 class="font-display text-3xl font-bold text-wegs-text">Inventory Report</h1>
        <p class="text-sm text-wegs-muted">Current ingredient stock levels with XLSX and PDF exports.</p>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          :disabled="ingredients.length === 0"
          class="inline-flex items-center gap-2 rounded-xl border border-wegs-border bg-wegs-surface px-4 py-2.5 text-sm font-semibold text-wegs-text hover:border-wegs-accent disabled:opacity-50"
          @click="exportInventoryXlsx(ingredients)"
        >
          <FileSpreadsheet class="h-4 w-4 text-emerald-400" />
          <span>Export XLSX</span>
        </button>
        <button
          type="button"
          :disabled="ingredients.length === 0"
          class="inline-flex items-center gap-2 rounded-xl bg-wegs-accent px-4 py-2.5 text-sm font-semibold text-wegs-bg hover:bg-wegs-accent-hover disabled:opacity-50"
          @click="exportInventoryPdf(ingredients)"
        >
          <FileDown class="h-4 w-4" />
          <span>Export PDF</span>
        </button>
      </div>
    </header>

    <StateCard v-if="loading" variant="loading" title="Loading inventory report..." />
    <StateCard
      v-else-if="errorMessage"
      variant="error"
      title="Failed to load inventory report"
      :description="errorMessage"
      retryable
      @retry="loadIngredients"
    />
    <StateCard
      v-else-if="ingredients.length === 0"
      variant="empty"
      title="No ingredients recorded"
      description="Add ingredients in Inventory to see them reported here."
    />

    <template v-else>
      <section class="grid gap-4 sm:grid-cols-3">
        <div class="rounded-2xl border border-wegs-border bg-wegs-surface p-5">
          <p class="text-xs font-semibold text-wegs-muted uppercase">Total Ingredients</p>
          <p class="mt-1 font-display text-3xl font-bold text-wegs-text tabular-nums">
            {{ ingredients.length }}
          </p>
        </div>
        <div class="rounded-2xl border border-wegs-border bg-wegs-surface p-5">
          <p class="text-xs font-semibold text-wegs-muted uppercase">Low Stock</p>
          <p class="mt-1 font-display text-3xl font-bold text-amber-300 tabular-nums">
            {{ lowCount }}
          </p>
        </div>
        <div class="rounded-2xl border border-wegs-border bg-wegs-surface p-5">
          <p class="text-xs font-semibold text-wegs-muted uppercase">Healthy Stock</p>
          <p class="mt-1 font-display text-3xl font-bold text-emerald-400 tabular-nums">
            {{ okCount }}
          </p>
        </div>
      </section>

      <div class="overflow-x-auto rounded-2xl border border-wegs-border bg-wegs-surface">
        <table class="w-full min-w-[560px] text-left text-sm">
          <thead class="border-b border-wegs-border text-xs font-semibold text-wegs-muted uppercase">
            <tr>
              <th class="px-5 py-3.5">Ingredient</th>
              <th class="px-5 py-3.5">Stock</th>
              <th class="px-5 py-3.5">Unit</th>
              <th class="px-5 py-3.5">Low Level</th>
              <th class="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-wegs-border">
            <tr v-for="item in ingredients" :key="item.id" class="hover:bg-wegs-surface-elevated/50">
              <td class="px-5 py-3.5 font-semibold text-wegs-text">{{ item.name }}</td>
              <td class="px-5 py-3.5 tabular-nums text-wegs-text">{{ item.stock }}</td>
              <td class="px-5 py-3.5 text-wegs-muted">{{ item.unit }}</td>
              <td class="px-5 py-3.5 tabular-nums text-wegs-muted">{{ item.low_level }}</td>
              <td class="px-5 py-3.5">
                <span
                  v-if="isLowStock(item)"
                  class="inline-flex rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300"
                >
                  Low Stock
                </span>
                <span
                  v-else
                  class="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400"
                >
                  OK
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>
