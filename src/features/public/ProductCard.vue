<script setup lang="ts">
import { Coffee, UtensilsCrossed } from 'lucide-vue-next'
import { formatCentavos } from '@/lib/money'
import type { Product } from '@/types'

defineProps<{
  product: Product
}>()
</script>

<template>
  <article
    class="group flex flex-col overflow-hidden rounded-2xl border border-wegs-border bg-wegs-surface transition-colors hover:border-wegs-accent/50"
  >
    <div class="relative aspect-[4/3] overflow-hidden bg-wegs-surface-elevated">
      <img
        v-if="product.image_url"
        :src="product.image_url"
        :alt="product.name"
        class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
      <div
        v-else
        class="flex h-full w-full items-center justify-center bg-gradient-to-br from-wegs-surface-elevated to-wegs-bg text-wegs-accent/70"
      >
        <UtensilsCrossed v-if="product.category.toLowerCase() === 'food'" class="h-12 w-12" />
        <Coffee v-else class="h-12 w-12" />
      </div>

      <span
        v-if="product.status === 'out_of_stock'"
        class="absolute top-3 right-3 rounded-full bg-red-500/90 px-3 py-1 text-xs font-semibold text-white shadow"
      >
        Out of Stock
      </span>
    </div>

    <div class="flex flex-1 flex-col justify-between gap-3 p-5">
      <div class="space-y-1">
        <p class="text-xs font-semibold tracking-wide text-wegs-accent uppercase">
          {{ product.category }}
        </p>
        <h3 class="font-display text-xl font-semibold text-wegs-text">
          {{ product.name }}
        </h3>
      </div>

      <div class="flex items-center justify-between">
        <span class="text-lg font-bold text-wegs-text tabular-nums">
          {{ formatCentavos(product.price_centavos) }}
        </span>
        <span
          v-if="product.status === 'available'"
          class="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400"
        >
          Available
        </span>
      </div>
    </div>
  </article>
</template>
