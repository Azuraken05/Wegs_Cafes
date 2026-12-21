<script setup lang="ts">
import { ref } from 'vue'
import { ImagePlus, Trash2 } from 'lucide-vue-next'

defineProps<{
  imageUrl: string | null
  publicId: string | null
}>()

const emit = defineEmits<{
  'update:imageUrl': [value: string | null]
  'update:publicId': [value: string | null]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const errorMessage = ref<string | null>(null)

function handleFileChange(event: Event) {
  errorMessage.value = null
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    errorMessage.value = 'Please choose an image file.'
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    const result = typeof reader.result === 'string' ? reader.result : null
    if (!result) {
      errorMessage.value = 'Could not read image file.'
      return
    }
    emit('update:imageUrl', result)
    emit('update:publicId', `wegs/menu/mock_${Date.now()}`)
  }
  reader.onerror = () => {
    errorMessage.value = 'Failed to read image file.'
  }
  reader.readAsDataURL(file)
}

function clearImage() {
  emit('update:imageUrl', null)
  emit('update:publicId', null)
  if (fileInput.value) fileInput.value.value = ''
}
</script>

<template>
  <div class="space-y-2">
    <div class="flex items-center justify-between">
      <span class="text-xs font-semibold text-wegs-text">Product Image</span>
      <span class="text-[11px] text-wegs-muted">Mock upload (Cloudinary in Phase 12)</span>
    </div>

    <div
      v-if="imageUrl"
      class="flex items-center gap-4 rounded-2xl border border-wegs-border bg-wegs-bg p-3"
    >
      <img
        :src="imageUrl"
        alt="Product preview"
        class="h-16 w-16 shrink-0 rounded-xl object-cover"
      />
      <div class="min-w-0 flex-1">
        <p class="truncate text-xs font-medium text-wegs-text">
          {{ publicId ?? 'Uploaded image' }}
        </p>
        <p class="text-[11px] text-wegs-muted">Ready to save</p>
      </div>
      <button
        type="button"
        class="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-wegs-border text-wegs-muted hover:border-red-500/40 hover:text-red-300"
        aria-label="Remove image"
        @click="clearImage"
      >
        <Trash2 class="h-4 w-4" />
      </button>
    </div>

    <label
      v-else
      class="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-wegs-border bg-wegs-bg px-4 py-6 text-center transition-colors hover:border-wegs-accent/60"
    >
      <ImagePlus class="h-6 w-6 text-wegs-accent" />
      <span class="text-xs font-semibold text-wegs-text">Choose image file</span>
      <span class="text-[11px] text-wegs-muted">PNG, JPG, or WebP</span>
      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        class="sr-only"
        @change="handleFileChange"
      />
    </label>

    <p v-if="errorMessage" class="text-xs font-medium text-red-400">{{ errorMessage }}</p>
  </div>
</template>
