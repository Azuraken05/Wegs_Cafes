<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { Menu, X } from 'lucide-vue-next'
import WegsLogo from '@/components/WegsLogo.vue'

const mobileOpen = ref(false)

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Menu', to: '/menu' },
  { label: 'Contact', to: '/contact' },
]
</script>

<template>
  <div class="flex min-h-screen flex-col bg-wegs-bg text-wegs-text">
    <a
      href="#main-content"
      class="sr-only fixed top-3 left-3 z-50 rounded-xl bg-wegs-accent px-4 py-2 text-sm font-semibold text-wegs-bg focus:not-sr-only"
    >
      Skip to main content
    </a>
    <header
      class="sticky top-0 z-40 border-b border-wegs-border bg-wegs-bg/90 backdrop-blur"
    >
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <RouterLink to="/" class="focus:outline-none focus-visible:ring-2 focus-visible:ring-wegs-accent rounded-lg">
          <WegsLogo size="md" />
        </RouterLink>

        <nav class="hidden items-center gap-1 md:flex" aria-label="Primary">
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="rounded-xl px-4 py-2 text-sm font-medium text-wegs-muted transition-colors hover:bg-wegs-surface hover:text-wegs-text"
            active-class="bg-wegs-surface text-wegs-accent"
          >
            {{ link.label }}
          </RouterLink>
        </nav>

        <button
          type="button"
          class="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-wegs-border bg-wegs-surface text-wegs-text md:hidden"
          :aria-expanded="mobileOpen"
          aria-label="Toggle navigation menu"
          @click="mobileOpen = !mobileOpen"
        >
          <X v-if="mobileOpen" class="h-5 w-5" />
          <Menu v-else class="h-5 w-5" />
        </button>
      </div>

      <nav
        v-if="mobileOpen"
        class="border-t border-wegs-border bg-wegs-surface px-4 py-3 md:hidden"
        aria-label="Mobile"
      >
        <div class="flex flex-col gap-1">
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="rounded-xl px-4 py-2.5 text-sm font-medium text-wegs-muted transition-colors hover:bg-wegs-surface-elevated hover:text-wegs-text"
            active-class="bg-wegs-surface-elevated text-wegs-accent"
            @click="mobileOpen = false"
          >
            {{ link.label }}
          </RouterLink>
        </div>
      </nav>
    </header>

    <main id="main-content" class="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <RouterView />
    </main>

    <footer class="border-t border-wegs-border bg-wegs-surface">
      <div
        class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left"
      >
        <WegsLogo size="sm" />
        <p class="text-sm text-wegs-muted">
          &copy; {{ new Date().getFullYear() }} Wegs Cafe. Coffee &amp; Food.
        </p>
      </div>
    </footer>
  </div>
</template>
