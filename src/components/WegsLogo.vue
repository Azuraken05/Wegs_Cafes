<script setup lang="ts">
import { ref } from 'vue'

withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    size: 'md',
  },
)

const imageFailed = ref(false)
</script>

<template>
  <span class="inline-flex items-center select-none">
    <img
      v-if="!imageFailed"
      src="/brand/wegs-logo.png"
      alt="Wegs"
      :class="[
        'w-auto object-contain',
        size === 'sm' ? 'h-8' : size === 'lg' ? 'h-16' : 'h-10',
      ]"
      @error="imageFailed = true"
    />
    <span
      v-else
      :class="[
        'font-display font-bold tracking-tight text-wegs-text inline-flex items-center gap-1.5',
        size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-4xl' : 'text-2xl',
      ]"
    >
      <span>Wegs</span>
      <span
        class="inline-block h-2.5 w-2.5 rounded-full bg-wegs-accent"
        aria-hidden="true"
      />
    </span>
  </span>
</template>
