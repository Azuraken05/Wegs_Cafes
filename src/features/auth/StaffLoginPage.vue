<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Lock, LogIn, ShieldAlert } from 'lucide-vue-next'
import WegsLogo from '@/components/WegsLogo.vue'
import { LoginRateLimiter } from '@/lib/rateLimit'
import { loginSchema } from '@/schemas'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const errorMessage = ref<string | null>(null)
const retrySeconds = ref(0)

const rateLimiter = new LoginRateLimiter(5, 60_000)
let timerId: number | null = null

function startCooldownTimer() {
  stopCooldownTimer()
  retrySeconds.value = rateLimiter.retryAfterSeconds()
  if (retrySeconds.value <= 0) return

  timerId = window.setInterval(() => {
    const remaining = rateLimiter.retryAfterSeconds()
    retrySeconds.value = remaining
    if (remaining <= 0) stopCooldownTimer()
  }, 1000)
}

function stopCooldownTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId)
    timerId = null
  }
}

onUnmounted(stopCooldownTimer)

function fillDemo(role: 'owner' | 'staff') {
  email.value = role === 'owner' ? 'owner@wegs.local' : 'staff@wegs.local'
  password.value = role === 'owner' ? 'owner123' : 'staff123'
  errorMessage.value = null
}

function safeRedirectPath(): string {
  const target = route.query.redirect
  if (typeof target === 'string' && target.startsWith('/staff') && !target.startsWith('/staff/login')) {
    return target
  }
  return '/staff/dashboard'
}

async function handleSubmit() {
  if (rateLimiter.isBlocked()) {
    startCooldownTimer()
    return
  }

  errorMessage.value = null
  const parsed = loginSchema.safeParse({ email: email.value, password: password.value })
  if (!parsed.success) {
    errorMessage.value = parsed.error.issues[0]?.message ?? 'Please check your credentials.'
    return
  }

  try {
    await auth.login(parsed.data.email, parsed.data.password)
    rateLimiter.reset()
    stopCooldownTimer()
    retrySeconds.value = 0
    await router.push(safeRedirectPath())
  } catch (err) {
    rateLimiter.recordFailure()
    if (rateLimiter.isBlocked()) {
      startCooldownTimer()
      errorMessage.value = 'Too many failed attempts. Please wait before trying again.'
    } else {
      const msg = err instanceof Error ? err.message : 'Login failed.'
      errorMessage.value = `${msg} (${rateLimiter.remainingAttempts()} attempts left)`
    }
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-wegs-bg p-5 text-wegs-text">
    <div
      class="w-full max-w-md space-y-6 rounded-3xl border border-wegs-border bg-wegs-surface p-8 shadow-2xl"
    >
      <div class="space-y-3 text-center">
        <div class="flex justify-center">
          <WegsLogo size="lg" />
        </div>
        <h1 class="font-display text-2xl font-bold text-wegs-text">Staff Portal</h1>
        <p class="text-xs text-wegs-muted">Sign in to access POS, orders, and inventory.</p>
      </div>

      <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
        <div class="space-y-1.5">
          <label for="login-email" class="block text-xs font-semibold text-wegs-text">Email</label>
          <input
            id="login-email"
            v-model="email"
            type="email"
            autocomplete="username"
            placeholder="you@wegs.local"
            class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
          />
        </div>

        <div class="space-y-1.5">
          <label for="login-password" class="block text-xs font-semibold text-wegs-text">
            Password
          </label>
          <input
            id="login-password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            placeholder="••••••••"
            class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
          />
        </div>

        <div
          v-if="retrySeconds > 0"
          class="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-300"
          role="alert"
        >
          <Lock class="h-4 w-4 shrink-0" />
          <span>Rate limited (5 tries/min). Try again in {{ retrySeconds }}s.</span>
        </div>

        <div
          v-else-if="errorMessage"
          class="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-300"
          role="alert"
        >
          <ShieldAlert class="mt-0.5 h-4 w-4 shrink-0" />
          <span>{{ errorMessage }}</span>
        </div>

        <button
          type="submit"
          :disabled="auth.loading || retrySeconds > 0"
          class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-wegs-accent px-5 py-3 text-sm font-semibold text-wegs-bg transition-colors hover:bg-wegs-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogIn class="h-4 w-4" />
          <span>
            {{
              retrySeconds > 0
                ? `Locked (${retrySeconds}s)`
                : auth.loading
                  ? 'Signing in...'
                  : 'Sign In'
            }}
          </span>
        </button>
      </form>

      <div class="space-y-2.5 rounded-2xl border border-wegs-border bg-wegs-bg/60 p-4">
        <p class="text-[11px] font-semibold tracking-wider text-wegs-muted uppercase">
          Demo accounts (mock mode)
        </p>
        <div class="grid grid-cols-2 gap-2">
          <button
            type="button"
            class="rounded-xl border border-wegs-border bg-wegs-surface px-3 py-2 text-xs font-semibold text-wegs-text transition-colors hover:border-wegs-accent"
            @click="fillDemo('owner')"
          >
            Fill Owner
          </button>
          <button
            type="button"
            class="rounded-xl border border-wegs-border bg-wegs-surface px-3 py-2 text-xs font-semibold text-wegs-text transition-colors hover:border-wegs-accent"
            @click="fillDemo('staff')"
          >
            Fill Staff
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
