<script setup lang="ts">
import { ref } from 'vue'
import { X } from 'lucide-vue-next'
import { repositories } from '@/repositories'
import { useAuthStore } from '@/stores/auth'
import type { Order } from '@/types'

const props = defineProps<{
  order: Order
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const auth = useAuthStore()
const reason = ref('')
const errorMessage = ref<string | null>(null)
const deleting = ref(false)

async function handleDelete() {
  errorMessage.value = null
  deleting.value = true
  try {
    await repositories.orders.softDelete({
      order_id: props.order.id,
      deleted_by: auth.user?.id ?? 'usr_staff_1',
      deleted_by_name: auth.user?.name ?? 'Staff',
      reason: reason.value,
    })
    emit('saved')
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to delete order.'
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Soft Delete Order"
    @click.self="emit('close')"
  >
    <div
      class="w-full max-w-md space-y-5 rounded-3xl border border-wegs-border bg-wegs-surface p-6 shadow-2xl"
    >
      <div class="flex items-start justify-between">
        <div>
          <h2 class="font-display text-2xl font-bold text-wegs-text">Delete Order</h2>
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

      <p class="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
        This soft-deletes the order. Ingredient stock will be restored automatically, and the
        deleted order remains viewable in Order History.
      </p>

      <div class="space-y-1.5">
        <label for="delete-reason" class="block text-xs font-semibold text-wegs-text">
          Reason for deletion (required)
        </label>
        <input
          id="delete-reason"
          v-model="reason"
          type="text"
          placeholder="e.g. Customer cancelled before preparation"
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
          :disabled="deleting"
          class="rounded-xl bg-red-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-60"
          @click="handleDelete"
        >
          {{ deleting ? 'Deleting...' : 'Confirm Delete' }}
        </button>
      </div>
    </div>
  </div>
</template>
