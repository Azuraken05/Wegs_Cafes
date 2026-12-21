<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, Coffee, Sparkles, UtensilsCrossed } from 'lucide-vue-next'
import StateCard from '@/components/StateCard.vue'
import { repositories } from '@/repositories'
import type { Product } from '@/types'
import ProductCard from './ProductCard.vue'

const featured = ref<Product[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

const highlights = [
  {
    icon: Coffee,
    title: 'Freshly Brewed',
    body: 'Espresso pulled to order with balanced roasts for hot and iced favorites.',
  },
  {
    icon: UtensilsCrossed,
    title: 'Kitchen Favorites',
    body: 'Warm, hearty food crafted to pair right beside your daily cup.',
  },
  {
    icon: Sparkles,
    title: 'Cozy Hangout',
    body: 'A relaxed neighborhood spot made for catch-ups, study sessions, and slow mornings.',
  },
]

async function loadFeatured() {
  loading.value = true
  errorMessage.value = null
  try {
    const products = await repositories.products.list()
    featured.value = products.filter((p) => p.status === 'available').slice(0, 3)
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Unable to load featured items.'
  } finally {
    loading.value = false
  }
}

onMounted(loadFeatured)
</script>

<template>
  <div class="space-y-16 sm:space-y-20">
    <!-- Hero -->
    <section
      class="relative overflow-hidden rounded-3xl border border-wegs-border bg-wegs-surface px-6 py-14 sm:px-12 sm:py-20"
    >
      <div
        class="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-wegs-accent/15 blur-3xl"
        aria-hidden="true"
      />
      <div class="relative max-w-2xl space-y-6">
        <span
          class="inline-flex items-center rounded-full bg-wegs-accent/15 px-3.5 py-1 text-xs font-semibold text-wegs-accent"
        >
          Welcome to Wegs
        </span>
        <h1 class="font-display text-4xl font-bold tracking-tight text-wegs-text sm:text-6xl">
          Coffee, food, and good company.
        </h1>
        <p class="text-base leading-relaxed text-wegs-muted sm:text-lg">
          Drop by for handcrafted espresso, refreshing non-coffee drinks, and comforting plates
          served fresh every day.
        </p>
        <div class="flex flex-wrap gap-3 pt-2">
          <RouterLink
            to="/menu"
            class="inline-flex items-center gap-2 rounded-2xl bg-wegs-accent px-6 py-3 text-sm font-semibold text-wegs-bg transition-colors hover:bg-wegs-accent-hover"
          >
            <span>Explore Menu</span>
            <ArrowRight class="h-4 w-4" />
          </RouterLink>
          <RouterLink
            to="/about"
            class="inline-flex items-center rounded-2xl border border-wegs-border bg-wegs-surface-elevated px-6 py-3 text-sm font-semibold text-wegs-text transition-colors hover:border-wegs-accent/60"
          >
            Our Story
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Highlights -->
    <section class="grid gap-5 md:grid-cols-3">
      <div
        v-for="item in highlights"
        :key="item.title"
        class="space-y-3 rounded-2xl border border-wegs-border bg-wegs-surface p-6"
      >
        <div
          class="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-wegs-accent/15 text-wegs-accent"
        >
          <component :is="item.icon" class="h-5 w-5" />
        </div>
        <h2 class="font-display text-xl font-semibold text-wegs-text">{{ item.title }}</h2>
        <p class="text-sm leading-relaxed text-wegs-muted">{{ item.body }}</p>
      </div>
    </section>

    <!-- Customer Favorites -->
    <section class="space-y-6">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="space-y-1">
          <h2 class="font-display text-3xl font-bold text-wegs-text">Customer Favorites</h2>
          <p class="text-sm text-wegs-muted">A quick look at what is brewing right now.</p>
        </div>
        <RouterLink
          to="/menu"
          class="inline-flex items-center gap-1.5 text-sm font-semibold text-wegs-accent hover:text-wegs-accent-hover"
        >
          <span>View full menu</span>
          <ArrowRight class="h-4 w-4" />
        </RouterLink>
      </div>

      <StateCard
        v-if="loading"
        variant="loading"
        title="Loading favorites..."
        description="Fetching the latest menu highlights."
      />
      <StateCard
        v-else-if="errorMessage"
        variant="error"
        title="Could not load favorites"
        :description="errorMessage"
        retryable
        @retry="loadFeatured"
      />
      <StateCard
        v-else-if="featured.length === 0"
        variant="empty"
        title="No featured items yet"
        description="Check back soon for freshly brewed favorites."
      />
      <div v-else class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ProductCard v-for="product in featured" :key="product.id" :product="product" />
      </div>
    </section>
  </div>
</template>
