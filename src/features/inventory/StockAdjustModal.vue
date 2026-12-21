<script setup lang="ts">
import { computed, ref } from 'vue'
import { X } from 'lucide-vue-next'
import { InsufficientStockError } from '@/lib/inventory'
import { repositories } from '@/repositories'
import { adjustStockSchema } from '@/schemas'
import { useAuthStore } from '@/stores/auth'
import type { Ingredient } from '@/types'

const props = defineProps<{
  ingredient: Ingredient
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const auth = useAuthStore()

const type = ref<'in' | 'out' | 'used'>('in')
const quantity = ref(0)
const reason = ref('')
const errorMessage = ref<string | null>(null)
const saving = ref(false)

const typeOptions: Array<{ value: 'in' | 'out' | 'used'; label: string }> = [
  { value: 'in', label: 'Stock In' },
  { value: 'out', label: 'Stock Out' },
  { value: 'used', label: 'Used' },
]

const resultingStock = computed(() => {
  const qty = Number.isFinite(Number(quantity.value)) ? Number(quantity.value) : 0
  return type.value === 'in' ? props.ingredient.stock + qty : props.ingredient.stock - qty
})

async function handleSubmit() {
  errorMessage.value = null
  const parsed = adjustStockSchema.safeParse({
    ingredient_id: props.ingredient.id,
    type: type.value,
    quantity: Number(quantity.value),
    reason: reason.value,
    user_id: auth.user?.id ?? 'usr_staff_1',
  })
  if (!parsed.success) {
    errorMessage.value = parsed.error.issues[0]?.message ?? 'Invalid stock adjustment.'
    return
  }

  saving.value = true
  try {
    await repositories.ingredients.adjustStock(parsed.data)
    emit('saved')
  } catch (err) {
    if (err instanceof InsufficientStockError) {
      errorMessage.value = err.message
    } else {
      errorMessage.value = err instanceof Error ? err.message : 'Failed to adjust stock.'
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
    aria-label="Adjust Stock"
    @click.self="emit('close')"
  >
    <div
      class="w-full max-w-md space-y-5 rounded-3xl border border-wegs-border bg-wegs-surface p-6 shadow-2xl"
    >
      <div class="flex items-start justify-between gap-3">
        <div>
          <h2 class="font-display text-2xl font-bold text-wegs-text">Adjust Stock</h2>
          <p class="text-sm text-wegs-muted">{{ ingredient.name }}</p>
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

      <div class="grid grid-cols-2 gap-3 rounded-2xl border border-wegs-border bg-wegs-bg p-4">
        <div>
          <p class="text-xs text-wegs-muted">Current</p>
          <p class="text-lg font-bold text-wegs-text tabular-nums">
            {{ ingredient.stock }} {{ ingredient.unit }}
          </p>
        </div>
        <div>
          <p class="text-xs text-wegs-muted">Resulting</p>
          <p
            :class="[
              'text-lg font-bold tabular-nums',
              resultingStock < 0 ? 'text-red-400' : 'text-wegs-accent',
            ]"
          >
            {{ resultingStock }} {{ ingredient.unit }}
          </p>
        </div>
      </div>

      <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
        <div class="space-y-1.5">
          <span class="block text-xs font-semibold text-wegs-text">Movement Type</span>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="opt in typeOptions"
              :key="opt.value"
              type="button"
              :class="[
                'rounded-xl border px-3 py-2 text-xs font-semibold transition-colors',
                type === opt.value
                  ? 'border-wegs-accent bg-wegs-accent text-wegs-bg'
                  : 'border-wegs-border bg-wegs-bg text-wegs-muted hover:text-wegs-text',
              ]"
              @click="type = opt.value"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <div class="space-y-1.5">
          <label for="adj-qty" class="block text-xs font-semibold text-wegs-text">
            Quantity ({{ ingredient.unit }})
          </label>
          <input
            id="adj-qty"
            v-model.number="quantity"
            type="number"
            min="0"
            step="any"
            class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
          />
        </div>

        <div class="space-y-1.5">
          <label for="adj-reason" class="block text-xs font-semibold text-wegs-text">Reason</label>
          <input
            id="adj-reason"
            v-model="reason"
            type="text"
            placeholder="e.g. Delivery batch, spillage, morning prep"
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
            {{ saving ? 'Applying...' : 'Apply Adjustment' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
