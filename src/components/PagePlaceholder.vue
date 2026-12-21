<script setup lang="ts">
defineProps<{
  title: string
  routeLabel: string
  phaseLabel: string
  description: string
}>()
</script>

<template>
  <section class="space-y-6">
    <header class="space-y-2">
      <div class="flex flex-wrap items-center gap-2">
        <span
          class="inline-flex items-center rounded-full bg-wegs-accent/15 px-3 py-1 text-xs font-semibold text-wegs-accent"
        >
          {{ phaseLabel }}
        </span>
        <span class="font-mono text-xs text-wegs-muted">{{ routeLabel }}</span>
      </div>
      <h1 class="font-display text-3xl font-bold tracking-tight text-wegs-text sm:text-4xl">
        {{ title }}
      </h1>
    </header>

    <div
      class="rounded-2xl border border-dashed border-wegs-border bg-wegs-surface p-8 text-wegs-muted"
    >
      <p class="max-w-2xl text-base leading-relaxed">{{ description }}</p>
      <slot />
    </div>
  </section>
</template>
