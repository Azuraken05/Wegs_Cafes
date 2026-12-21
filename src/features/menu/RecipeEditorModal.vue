<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Plus, Trash2, X } from 'lucide-vue-next'
import StateCard from '@/components/StateCard.vue'
import { repositories } from '@/repositories'
import { setRecipeSchema } from '@/schemas'
import type { Ingredient, Product } from '@/types'

const props = defineProps<{
  product: Product
  ingredients: Ingredient[]
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

interface RecipeRow {
  ingredient_id: string
  quantity: number
}

const rows = ref<RecipeRow[]>([])
const loading = ref(true)
const saving = ref(false)
const errorMessage = ref<string | null>(null)

const ingredientMap = computed(() => new Map(props.ingredients.map((i) => [i.id, i])))

function addRow() {
  const first = props.ingredients[0]
  if (!first) return
  rows.value.push({ ingredient_id: first.id, quantity: 1 })
}

function removeRow(index: number) {
  rows.value.splice(index, 1)
}

async function loadRecipe() {
  loading.value = true
  errorMessage.value = null
  try {
    const existing = await repositories.products.getRecipe(props.product.id)
    rows.value = existing.map((item) => ({
      ingredient_id: item.ingredient_id,
      quantity: item.quantity,
    }))
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Unable to load recipe.'
  } finally {
    loading.value = false
  }
}

async function handleSave() {
  errorMessage.value = null
  const parsed = setRecipeSchema.safeParse(
    rows.value.map((r) => ({ ingredient_id: r.ingredient_id, quantity: Number(r.quantity) })),
  )
  if (!parsed.success) {
    errorMessage.value = parsed.error.issues[0]?.message ?? 'Invalid recipe entries.'
    return
  }

  saving.value = true
  try {
    await repositories.products.setRecipe(props.product.id, parsed.data)
    emit('saved')
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to save recipe.'
  } finally {
    saving.value = false
  }
}

onMounted(loadRecipe)
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Edit Recipe"
    @click.self="emit('close')"
  >
    <div
      class="w-full max-w-lg space-y-5 rounded-3xl border border-wegs-border bg-wegs-surface p-6 shadow-2xl"
    >
      <div class="flex items-start justify-between gap-3">
        <div>
          <h2 class="font-display text-2xl font-bold text-wegs-text">Recipe</h2>
          <p class="text-sm text-wegs-muted">
            Ingredients deducted per order of {{ product.name }}.
          </p>
        </div>
        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-xl text-wegs-muted hover:bg-wegs-surface-elevated hover:text-wegs-text"
          aria-label="Close modal"
          @click="emit('close')"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <StateCard v-if="loading" variant="loading" title="Loading recipe..." />

      <div v-else class="space-y-4">
        <div
          v-if="rows.length === 0"
          class="rounded-2xl border border-dashed border-wegs-border p-5 text-center text-sm text-wegs-muted"
        >
          No ingredients assigned yet. Add one below to track automatic deductions.
        </div>

        <div v-else class="max-h-72 space-y-2.5 overflow-y-auto pr-1">
          <div
            v-for="(row, index) in rows"
            :key="index"
            class="flex items-center gap-2 rounded-xl border border-wegs-border bg-wegs-bg p-2.5"
          >
            <select
              v-model="row.ingredient_id"
              aria-label="Ingredient"
              class="min-w-0 flex-1 rounded-lg border border-wegs-border bg-wegs-surface px-3 py-2 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
            >
              <option v-for="ing in ingredients" :key="ing.id" :value="ing.id">
                {{ ing.name }} ({{ ing.unit }})
              </option>
            </select>

            <input
              v-model.number="row.quantity"
              type="number"
              min="0.01"
              step="any"
              aria-label="Quantity"
              class="w-24 rounded-lg border border-wegs-border bg-wegs-surface px-3 py-2 text-sm text-wegs-text tabular-nums focus:border-wegs-accent focus:outline-none"
            />

            <span class="w-10 text-xs text-wegs-muted">
              {{ ingredientMap.get(row.ingredient_id)?.unit ?? '' }}
            </span>

            <button
              type="button"
              class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-wegs-muted hover:bg-red-500/15 hover:text-red-300"
              aria-label="Remove ingredient"
              @click="removeRow(index)"
            >
              <Trash2 class="h-4 w-4" />
            </button>
          </div>
        </div>

        <button
          type="button"
          :disabled="ingredients.length === 0"
          class="inline-flex items-center gap-1.5 rounded-xl border border-wegs-border px-3.5 py-2 text-xs font-semibold text-wegs-text hover:border-wegs-accent disabled:opacity-50"
          @click="addRow"
        >
          <Plus class="h-3.5 w-3.5" />
          <span>Add Ingredient Row</span>
        </button>

        <p
          v-if="errorMessage"
          class="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-300"
          role="alert"
        >
          {{ errorMessage }}
        </p>

        <div class="flex justify-end gap-2 pt-2">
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
            class="rounded-xl bg-wegs-accent px-5 py-2.5 text-sm font-semibold text-wegs-bg transition-colors hover:bg-wegs-accent-hover disabled:opacity-60"
            @click="handleSave"
          >
            {{ saving ? 'Saving...' : 'Save Recipe' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
