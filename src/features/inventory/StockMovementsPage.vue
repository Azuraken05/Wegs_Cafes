<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import StateCard from '@/components/StateCard.vue'
import { repositories } from '@/repositories'
import type { Ingredient, StockMovement, StockMovementType, User } from '@/types'

const movements = ref<StockMovement[]>([])
const ingredients = ref<Ingredient[]>([])
const users = ref<User[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

const selectedIngredient = ref('')
const selectedType = ref<'' | StockMovementType>('')

const ingredientMap = computed(() => new Map(ingredients.value.map((i) => [i.id, i])))
const userMap = computed(() => new Map(users.value.map((u) => [u.id, u.name])))

const typeOptions: Array<{ value: StockMovementType; label: string }> = [
  { value: 'in', label: 'Stock In' },
  { value: 'out', label: 'Stock Out' },
  { value: 'used', label: 'Used' },
  { value: 'order_deduct', label: 'Order Deduct' },
  { value: 'order_restore', label: 'Order Restore' },
]

const filteredMovements = computed(() => {
  return movements.value.filter((mv) => {
    const matchIngredient =
      !selectedIngredient.value || mv.ingredient_id === selectedIngredient.value
    const matchType = !selectedType.value || mv.type === selectedType.value
    return matchIngredient && matchType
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

function typeBadgeClass(type: StockMovementType): string {
  if (type === 'in' || type === 'order_restore') {
    return 'bg-emerald-500/15 text-emerald-400'
  }
  return 'bg-amber-500/15 text-amber-300'
}

async function loadData() {
  loading.value = true
  errorMessage.value = null
  try {
    const [mvList, ingList, userList] = await Promise.all([
      repositories.stockMovements.list(),
      repositories.ingredients.list(),
      repositories.users.list(),
    ])
    movements.value = mvList
    ingredients.value = ingList
    users.value = userList
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Unable to load stock movement log.'
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div class="space-y-1">
        <RouterLink
          to="/staff/inventory"
          class="inline-flex items-center gap-1 text-xs font-semibold text-wegs-accent hover:text-wegs-accent-hover"
        >
          <ArrowLeft class="h-3.5 w-3.5" />
          <span>Back to Inventory</span>
        </RouterLink>
        <h1 class="font-display text-3xl font-bold text-wegs-text">Stock Movement Log</h1>
        <p class="text-sm text-wegs-muted">
          Every stock addition, deduction, and order movement with previous and resulting stock.
        </p>
      </div>
    </header>

    <div
      class="flex flex-col gap-3 rounded-2xl border border-wegs-border bg-wegs-surface p-4 sm:flex-row sm:items-center"
    >
      <select
        v-model="selectedIngredient"
        aria-label="Filter by ingredient"
        class="rounded-xl border border-wegs-border bg-wegs-bg px-3 py-2 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
      >
        <option value="">All ingredients</option>
        <option v-for="ing in ingredients" :key="ing.id" :value="ing.id">
          {{ ing.name }}
        </option>
      </select>

      <select
        v-model="selectedType"
        aria-label="Filter by movement type"
        class="rounded-xl border border-wegs-border bg-wegs-bg px-3 py-2 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
      >
        <option value="">All types</option>
        <option v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
          {{ opt.label }}
        </option>
      </select>
    </div>

    <StateCard v-if="loading" variant="loading" title="Loading stock log..." />
    <StateCard
      v-else-if="errorMessage"
      variant="error"
      title="Failed to load stock log"
      :description="errorMessage"
      retryable
      @retry="loadData"
    />
    <StateCard
      v-else-if="filteredMovements.length === 0"
      variant="empty"
      title="No stock movements found"
      description="Changes to inventory will appear here automatically."
    />

    <div v-else class="overflow-x-auto rounded-2xl border border-wegs-border bg-wegs-surface">
      <table class="w-full min-w-[760px] text-left text-sm">
        <thead class="border-b border-wegs-border text-xs font-semibold text-wegs-muted uppercase">
          <tr>
            <th class="px-5 py-3.5">Date</th>
            <th class="px-5 py-3.5">Ingredient</th>
            <th class="px-5 py-3.5">Type</th>
            <th class="px-5 py-3.5">Qty</th>
            <th class="px-5 py-3.5">Prev → Result</th>
            <th class="px-5 py-3.5">Reason</th>
            <th class="px-5 py-3.5">By</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-wegs-border">
          <tr v-for="mv in filteredMovements" :key="mv.id" class="hover:bg-wegs-surface-elevated/50">
            <td class="px-5 py-3.5 whitespace-nowrap text-xs text-wegs-muted">
              {{ formatDate(mv.created_at) }}
            </td>
            <td class="px-5 py-3.5 font-semibold text-wegs-text">
              {{ ingredientMap.get(mv.ingredient_id)?.name ?? mv.ingredient_id }}
            </td>
            <td class="px-5 py-3.5">
              <span
                :class="[
                  'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold',
                  typeBadgeClass(mv.type),
                ]"
              >
                {{ mv.type }}
              </span>
            </td>
            <td class="px-5 py-3.5 tabular-nums text-wegs-text">
              {{ mv.quantity }} {{ ingredientMap.get(mv.ingredient_id)?.unit ?? '' }}
            </td>
            <td class="px-5 py-3.5 whitespace-nowrap tabular-nums text-wegs-muted">
              {{ mv.previous_stock }} → <span class="font-semibold text-wegs-text">{{ mv.resulting_stock }}</span>
            </td>
            <td class="px-5 py-3.5 text-wegs-muted">{{ mv.reason }}</td>
            <td class="px-5 py-3.5 text-wegs-muted">
              {{ userMap.get(mv.user_id) ?? mv.user_id }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
