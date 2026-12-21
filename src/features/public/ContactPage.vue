<script setup lang="ts">
import { computed, ref } from 'vue'
import { CheckCircle2, Clock, Mail, MapPin, Send } from 'lucide-vue-next'
import { repositories } from '@/repositories'
import { createFeedbackSchema } from '@/schemas'

const message = ref('')
const fieldError = ref<string | null>(null)
const submitError = ref<string | null>(null)
const submitting = ref(false)
const submitted = ref(false)

const charCount = computed(() => message.value.length)

async function handleSubmit() {
  fieldError.value = null
  submitError.value = null

  const parsed = createFeedbackSchema.safeParse({ message: message.value })
  if (!parsed.success) {
    fieldError.value = parsed.error.issues[0]?.message ?? 'Please enter a valid message.'
    return
  }

  submitting.value = true
  try {
    await repositories.feedback.create(parsed.data.message)
    message.value = ''
    submitted.value = true
  } catch (err) {
    submitError.value =
      err instanceof Error ? err.message : 'Something went wrong while sending your message.'
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  submitted.value = false
  fieldError.value = null
  submitError.value = null
}
</script>

<template>
  <div class="space-y-10">
    <header class="max-w-2xl space-y-2">
      <span
        class="inline-flex items-center rounded-full bg-wegs-accent/15 px-3.5 py-1 text-xs font-semibold text-wegs-accent"
      >
        Get in Touch
      </span>
      <h1 class="font-display text-4xl font-bold tracking-tight text-wegs-text sm:text-5xl">
        Contact
      </h1>
      <p class="text-sm text-wegs-muted sm:text-base">
        Have a suggestion, favorite drink request, or feedback from your visit? Drop us a note.
      </p>
    </header>

    <div class="grid gap-8 lg:grid-cols-5">
      <!-- Info card -->
      <aside class="space-y-6 rounded-3xl border border-wegs-border bg-wegs-surface p-7 lg:col-span-2">
        <h2 class="font-display text-2xl font-semibold text-wegs-text">Cafe Details</h2>
        <div class="space-y-5 text-sm">
          <div class="flex items-start gap-3">
            <MapPin class="mt-0.5 h-5 w-5 shrink-0 text-wegs-accent" />
            <div>
              <p class="font-semibold text-wegs-text">Address</p>
              <p class="text-wegs-muted">Wegs Cafe — [CITY]</p>
            </div>
          </div>
          <div class="flex items-start gap-3">
            <Clock class="mt-0.5 h-5 w-5 shrink-0 text-wegs-accent" />
            <div>
              <p class="font-semibold text-wegs-text">Opening Hours</p>
              <p class="text-wegs-muted">Monday – Sunday, 8:00 AM – 9:00 PM</p>
            </div>
          </div>
          <div class="flex items-start gap-3">
            <Mail class="mt-0.5 h-5 w-5 shrink-0 text-wegs-accent" />
            <div>
              <p class="font-semibold text-wegs-text">Email</p>
              <p class="text-wegs-muted">hello@wegscafe.example</p>
            </div>
          </div>
        </div>
      </aside>

      <!-- Feedback form -->
      <section class="rounded-3xl border border-wegs-border bg-wegs-surface p-7 lg:col-span-3">
        <div v-if="submitted" class="flex flex-col items-center gap-4 py-8 text-center">
          <CheckCircle2 class="h-12 w-12 text-emerald-400" />
          <h2 class="font-display text-2xl font-bold text-wegs-text">Thanks for your feedback!</h2>
          <p class="max-w-sm text-sm text-wegs-muted">
            Your message has been saved. We appreciate you taking the time to share your thoughts.
          </p>
          <button
            type="button"
            class="mt-2 rounded-xl bg-wegs-accent px-5 py-2.5 text-sm font-semibold text-wegs-bg transition-colors hover:bg-wegs-accent-hover"
            @click="resetForm"
          >
            Send another message
          </button>
        </div>

        <form v-else class="space-y-5" novalidate @submit.prevent="handleSubmit">
          <h2 class="font-display text-2xl font-semibold text-wegs-text">Send Feedback</h2>

          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs">
              <label for="feedback-message" class="font-semibold text-wegs-text">Message</label>
              <span :class="charCount > 1000 ? 'text-red-400' : 'text-wegs-muted'">
                {{ charCount }} / 1000
              </span>
            </div>
            <textarea
              id="feedback-message"
              v-model="message"
              rows="5"
              placeholder="Tell us what you loved or how we can make Wegs even better..."
              class="w-full rounded-2xl border border-wegs-border bg-wegs-bg p-4 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
              :aria-invalid="Boolean(fieldError)"
            />
            <p v-if="fieldError" class="text-xs font-medium text-red-400">{{ fieldError }}</p>
          </div>

          <p
            v-if="submitError"
            class="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            role="alert"
          >
            {{ submitError }}
          </p>

          <button
            type="submit"
            :disabled="submitting"
            class="inline-flex items-center gap-2 rounded-2xl bg-wegs-accent px-6 py-3 text-sm font-semibold text-wegs-bg transition-colors hover:bg-wegs-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send class="h-4 w-4" />
            <span>{{ submitting ? 'Sending...' : 'Send Feedback' }}</span>
          </button>
        </form>
      </section>
    </div>
  </div>
</template>
