<script setup lang="ts">
import { Clock, Coffee, MapPin, UtensilsCrossed } from 'lucide-vue-next'
</script>

<template>
  <div class="space-y-12">
    <header class="max-w-2xl space-y-3">
      <span
        class="inline-flex items-center rounded-full bg-wegs-accent/15 px-3.5 py-1 text-xs font-semibold text-wegs-accent"
      >
        Our Story
      </span>
      <h1 class="font-display text-4xl font-bold tracking-tight text-wegs-text sm:text-5xl">
        About Wegs
      </h1>
      <p class="text-base leading-relaxed text-wegs-muted sm:text-lg">
        Wegs started with a simple idea: build a warm, laid-back neighborhood cafe where great
        coffee and comforting food belong at the same table.
      </p>
    </header>

    <section class="grid gap-6 md:grid-cols-2">
      <div class="space-y-3 rounded-2xl border border-wegs-border bg-wegs-surface p-7">
        <div
          class="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-wegs-accent/15 text-wegs-accent"
        >
          <Coffee class="h-5 w-5" />
        </div>
        <h2 class="font-display text-2xl font-semibold text-wegs-text">Specialty Coffee</h2>
        <p class="text-sm leading-relaxed text-wegs-muted">
          From crisp iced americanos to velvety Spanish lattes and caramel macchiatos, every cup is
          prepared fresh to order using carefully dialed-in espresso.
        </p>
      </div>

      <div class="space-y-3 rounded-2xl border border-wegs-border bg-wegs-surface p-7">
        <div
          class="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-wegs-accent/15 text-wegs-accent"
        >
          <UtensilsCrossed class="h-5 w-5" />
        </div>
        <h2 class="font-display text-2xl font-semibold text-wegs-text">All-Day Comfort Food</h2>
        <p class="text-sm leading-relaxed text-wegs-muted">
          Our kitchen keeps it honest and satisfying—toasty sourdough, breakfast staples, and
          easy plates that make staying for a second cup irresistible.
        </p>
      </div>
    </section>

    <section class="rounded-3xl border border-wegs-border bg-wegs-surface p-7 sm:p-10">
      <h2 class="font-display text-2xl font-bold text-wegs-text sm:text-3xl">Visit Us</h2>
      <div class="mt-6 grid gap-6 sm:grid-cols-2">
        <div class="flex items-start gap-3">
          <div
            class="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-wegs-surface-elevated text-wegs-accent"
          >
            <MapPin class="h-4 w-4" />
          </div>
          <div class="space-y-1">
            <h3 class="font-semibold text-wegs-text">Location</h3>
            <p class="text-sm text-wegs-muted">Wegs Cafe — [CITY] (address coming soon)</p>
          </div>
        </div>

        <div class="flex items-start gap-3">
          <div
            class="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-wegs-surface-elevated text-wegs-accent"
          >
            <Clock class="h-4 w-4" />
          </div>
          <div class="space-y-1">
            <h3 class="font-semibold text-wegs-text">Hours</h3>
            <p class="text-sm text-wegs-muted">Daily, 8:00 AM – 9:00 PM (placeholder schedule)</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
