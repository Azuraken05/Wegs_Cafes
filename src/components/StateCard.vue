<script setup lang="ts">
import { AlertCircle, Inbox, Loader2 } from 'lucide-vue-next'

withDefaults(
  defineProps<{
    variant: 'loading' | 'empty' | 'error'
    title: string
    description?: string
    retryable?: boolean
  }>(),
  {
    description: undefined,
    retryable: false,
  },
)

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div
    class="flex flex-col items-center justify-center gap-3 rounded-2xl border border-wegs-border bg-wegs-surface px-6 py-12 text-center"
    :role="variant === 'error' ? 'alert' : 'status'"
  >
    <Loader2
      v-if="variant === 'loading'"
      class="h-8 w-8 animate-spin text-wegs-accent"
      aria-hidden="true"
    />
    <AlertCircle
      v-else-if="variant === 'error'"
      class="h-8 w-8 text-red-400"
      aria-hidden="true"
    />
    <Inbox v-else class="h-8 w-8 text-wegs-muted" aria-hidden="true" />

    <h3 class="font-display text-lg font-semibold text-wegs-text">{{ title }}</h3>
    <p v-if="description" class="max-w-md text-sm text-wegs-muted">{{ description }}</p>

    <button
      v-if="variant === 'error' && retryable"
      type="button"
      class="mt-2 inline-flex items-center rounded-xl bg-wegs-accent px-4 py-2 text-sm font-semibold text-wegs-bg transition-colors hover:bg-wegs-accent-hover"
      @click="emit('retry')"
    >
      Try again
    </button>
  </div>
</template>
