<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
</script>

<template>
  <section class="flex flex-col items-center justify-center gap-5 py-20 text-center">
    <span
      class="inline-flex items-center rounded-full bg-wegs-accent/15 px-3.5 py-1 text-xs font-semibold text-wegs-accent"
    >
      404
    </span>
    <h1 class="font-display text-4xl font-bold text-wegs-text sm:text-5xl">Page not found</h1>
    <p class="max-w-md text-sm text-wegs-muted sm:text-base">
      We couldn't find the page you were looking for. Head back home to explore Wegs Cafe.
    </p>
    <RouterLink
      to="/"
      class="mt-2 inline-flex items-center gap-2 rounded-2xl bg-wegs-accent px-6 py-3 text-sm font-semibold text-wegs-bg hover:bg-wegs-accent-hover"
    >
      <ArrowLeft class="h-4 w-4" />
      <span>Back to Home</span>
    </RouterLink>
  </section>
</template>
