<script setup lang="ts">
import { computed, ref } from 'vue'
import { X } from 'lucide-vue-next'
import { pesosToCentavos } from '@/lib/money'
import { repositories } from '@/repositories'
import { createProductSchema, updateProductSchema } from '@/schemas'
import type { Product, ProductStatus } from '@/types'
import ImageUploadMock from './ImageUploadMock.vue'

const props = defineProps<{
  product: Product | null
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const isEdit = computed(() => props.product !== null)

const name = ref(props.product?.name ?? '')
const category = ref(props.product?.category ?? 'Coffee')
const pricePesos = ref(props.product ? props.product.price_centavos / 100 : 120)
const status = ref<ProductStatus>(props.product?.status ?? 'available')
const imageUrl = ref<string | null>(props.product?.image_url ?? null)
const imagePublicId = ref<string | null>(props.product?.image_public_id ?? null)

const errorMessage = ref<string | null>(null)
const saving = ref(false)

async function handleSubmit() {
  errorMessage.value = null
  const payload = {
    name: name.value,
    category: category.value,
    price_centavos: pesosToCentavos(Number(pricePesos.value)),
    status: status.value,
    image_url: imageUrl.value,
    image_public_id: imagePublicId.value,
  }

  const schema = isEdit.value ? updateProductSchema : createProductSchema
  const parsed = schema.safeParse(payload)
  if (!parsed.success) {
    errorMessage.value = parsed.error.issues[0]?.message ?? 'Invalid product details.'
    return
  }

  saving.value = true
  try {
    if (isEdit.value && props.product) {
      await repositories.products.update(props.product.id, parsed.data)
    } else {
      await repositories.products.create(createProductSchema.parse(payload))
    }
    emit('saved')
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to save product.'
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
    :aria-label="isEdit ? 'Edit Product' : 'Add Product'"
    @click.self="emit('close')"
  >
    <div
      class="w-full max-w-md space-y-5 rounded-3xl border border-wegs-border bg-wegs-surface p-6 shadow-2xl"
    >
      <div class="flex items-center justify-between">
        <h2 class="font-display text-2xl font-bold text-wegs-text">
          {{ isEdit ? 'Edit Product' : 'Add Product' }}
        </h2>
        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-xl text-wegs-muted hover:bg-wegs-surface-elevated hover:text-wegs-text"
          aria-label="Close modal"
          @click="emit('close')"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
        <div class="space-y-1.5">
          <label for="prd-name" class="block text-xs font-semibold text-wegs-text">Name</label>
          <input
            id="prd-name"
            v-model="name"
            type="text"
            placeholder="e.g. Spanish Latte"
            class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-1.5">
            <label for="prd-category" class="block text-xs font-semibold text-wegs-text">
              Category
            </label>
            <input
              id="prd-category"
              v-model="category"
              type="text"
              placeholder="Coffee, Food..."
              class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
            />
          </div>

          <div class="space-y-1.5">
            <label for="prd-price" class="block text-xs font-semibold text-wegs-text">
              Price (₱)
            </label>
            <input
              id="prd-price"
              v-model.number="pricePesos"
              type="number"
              min="0"
              step="0.01"
              class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
            />
          </div>
        </div>

        <div class="space-y-1.5">
          <label for="prd-status" class="block text-xs font-semibold text-wegs-text">Status</label>
          <select
            id="prd-status"
            v-model="status"
            class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none"
          >
            <option value="available">Available</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>

        <ImageUploadMock
          :image-url="imageUrl"
          :public-id="imagePublicId"
          @update:image-url="imageUrl = $event"
          @update:public-id="imagePublicId = $event"
        />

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
            {{ saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Product' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
