<script setup lang="ts">
import { computed } from 'vue'
import { formatCentavos } from '@/lib/money'
import type { Order } from '@/types'

const props = defineProps<{
  orders: Order[]
}>()

interface MonthBucket {
  key: string
  label: string
  totalCentavos: number
  count: number
}

const buckets = computed<MonthBucket[]>(() => {
  const map = new Map<string, { totalCentavos: number; count: number }>()
  for (const order of props.orders) {
    const d = new Date(order.created_at)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const prev = map.get(key) ?? { totalCentavos: 0, count: 0 }
    map.set(key, {
      totalCentavos: prev.totalCentavos + order.total_centavos,
      count: prev.count + 1,
    })
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, stats]) => {
      const [year, month] = key.split('-')
      const date = new Date(Number(year), Number(month) - 1, 1)
      const label = date.toLocaleString('en-PH', { month: 'short', year: 'numeric' })
      return { key, label, ...stats }
    })
})

const maxTotal = computed(() =>
  Math.max(1, ...buckets.value.map((b) => b.totalCentavos)),
)
</script>

<template>
  <section class="space-y-4 rounded-2xl border border-wegs-border bg-wegs-surface p-5">
    <h2 class="font-display text-xl font-bold text-wegs-text">Monthly Totals</h2>

    <p v-if="buckets.length === 0" class="py-8 text-center text-sm text-wegs-muted">
      No sales data for the selected range.
    </p>

    <div v-else class="space-y-3">
      <div v-for="bucket in buckets" :key="bucket.key" class="space-y-1.5">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-wegs-text">
            {{ bucket.label }}
            <span class="font-normal text-wegs-muted">({{ bucket.count }} orders)</span>
          </span>
          <span class="font-bold text-wegs-accent tabular-nums">
            {{ formatCentavos(bucket.totalCentavos) }}
          </span>
        </div>
        <div class="h-3 overflow-hidden rounded-full bg-wegs-bg">
          <div
            class="h-full rounded-full bg-wegs-accent transition-all duration-300"
            :style="{ width: `${Math.max(4, Math.round((bucket.totalCentavos / maxTotal) * 100))}%` }"
          />
        </div>
      </div>
    </div>
  </section>
</template>
