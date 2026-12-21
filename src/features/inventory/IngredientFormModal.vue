<script setup lang="ts">
import { computed, ref } from 'vue'
import { X } from 'lucide-vue-next'
import { repositories } from '@/repositories'
import { createIngredientSchema, updateIngredientSchema } from '@/schemas'
import type { Ingredient } from '@/types'

const props = defineProps<{
  ingredient: Ingredient | null
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const isEdit = computed(() => props.ingredient !== null)

const name = ref(props.ingredient?.name ?? '')
const unit = ref(props.ingredient?.unit ?? '')
const stock = ref(props.ingredient?.stock ?? 0)
const lowLevel = ref(props.ingredient?.low_level ?? 0)

const errorMessage = ref<string | null>(null)
const saving = ref(false)

async function handleSubmit() {
  errorMessage.value = null

  if (isEdit.value && props.ingredient) {
    const parsed = updateIngredientSchema.safeParse({
      name: name.value,
      unit: unit.value,
      low_level: Number(lowLevel.value),
    })
    if (!parsed.success) {
      errorMessage.value = parsed.error.issues[0]?.message ?? 'Invalid ingredient details.'
      return
    }

    saving.value = true
    try {
      await repositories.ingredients.update(props.ingredient.id, parsed.data)
      emit('saved')
    } catch (err) {
      errorMessage.value = err instanceof Error ? err.message : 'Failed to update ingredient.'
    } finally {
      saving.value = false
    }
    return
  }

  const parsed = createIngredientSchema.safeParse({
    name: name.value,
    unit: unit.value,
    stock: Number(stock.value),
    low_level: Number(lowLevel.value),
  })
  if (!parsed.success) {
    errorMessage.value = parsed.error.issues[0]?.message ?? 'Invalid ingredient details.'
    return
  }

  saving.value = true
  try {
    await repositories.ingredients.create(parsed.data)
    emit('saved')
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to add ingredient.'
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
    :aria-label="isEdit ? 'Edit Ingredient' : 'Add Ingredient'"
    @click.self="emit('close')"
  >
    <div
      class="w-full max-w-md space-y-5 rounded-3xl border border-wegs-border bg-wegs-surface p-6 shadow-2xl"
    >
      <div class="flex items-center justify-between">
        <h2 class="font-display text-2xl font-bold text-wegs-text">
          {{ isEdit ? 'Edit Ingredient' : 'Add Ingredient' }}
        </h2>
        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-xl text-wegs-muted hover:bg-wegs-surface-elevated hover:text-wegs-text"
          aria-label="Close modal"
          @click="emit('close')"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
        <div class="space-y-1.5">
          <label for="ing-name" class="block text-xs font-semibold text-wegs-text">Name</label>
          <input
            id="ing-name"
            v-model="name"
            type="text"
            placeholder="e.g. Espresso Beans"
            class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-1.5">
            <label for="ing-unit" class="block text-xs font-semibold text-wegs-text">Unit</label>
            <input
              id="ing-unit"
              v-model="unit"
              type="text"
              placeholder="g, ml, pc, slice"
              class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
            />
          </div>

          <div class="space-y-1.5">
            <label for="ing-low" class="block text-xs font-semibold text-wegs-text">
              Low-stock Level
            </label>
            <input
              id="ing-low"
              v-model.number="lowLevel"
              type="number"
              min="0"
              step="any"
              class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
            />
          </div>
        </div>

        <div v-if="!isEdit" class="space-y-1.5">
          <label for="ing-stock" class="block text-xs font-semibold text-wegs-text">
            Opening Stock
          </label>
          <input
            id="ing-stock"
            v-model.number="stock"
            type="number"
            min="0"
            step="any"
            class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
          />
        </div>
        <p v-else class="rounded-xl bg-wegs-bg px-3 py-2 text-xs text-wegs-muted">
          Use <strong class="text-wegs-text">Adjust Stock</strong> to change current quantity so
          every change is logged.
        </p>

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
            type="submit"
            :disabled="saving"
            class="rounded-xl bg-wegs-accent px-5 py-2.5 text-sm font-semibold text-wegs-bg transition-colors hover:bg-wegs-accent-hover disabled:opacity-60"
          >
            {{ saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Ingredient' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
