<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-vue-next'
import StateCard from '@/components/StateCard.vue'
import { LastOwnerError } from '@/lib/inventory'
import { repositories } from '@/repositories'
import type { User } from '@/types'
import StaffFormModal from './StaffFormModal.vue'

const users = ref<User[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)
const actionError = ref<string | null>(null)

const showModal = ref(false)
const editingUser = ref<User | null>(null)

const ownerCount = computed(() => users.value.filter((u) => u.role === 'owner').length)
const staffCount = computed(() => users.value.filter((u) => u.role === 'staff').length)

function isLastOwner(user: User): boolean {
  return user.role === 'owner' && ownerCount.value <= 1
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

async function loadUsers() {
  loading.value = true
  errorMessage.value = null
  actionError.value = null
  try {
    users.value = await repositories.users.list()
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Unable to load staff accounts.'
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingUser.value = null
  showModal.value = true
}

function openEdit(user: User) {
  editingUser.value = user
  showModal.value = true
}

async function handleDelete(user: User) {
  actionError.value = null
  if (!window.confirm(`Delete account "${user.name}" (@${user.username})?`)) return
  try {
    await repositories.users.remove(user.id)
    await loadUsers()
  } catch (err) {
    actionError.value =
      err instanceof LastOwnerError
        ? err.message
        : err instanceof Error
          ? err.message
          : 'Failed to delete account.'
  }
}

async function handleSaved() {
  showModal.value = false
  editingUser.value = null
  await loadUsers()
}

onMounted(loadUsers)
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="font-display text-3xl font-bold text-wegs-text">Staff Accounts</h1>
          <span class="rounded-full bg-wegs-surface-elevated px-3 py-1 text-xs font-semibold text-wegs-muted">
            {{ ownerCount }} Owner · {{ staffCount }} Staff
          </span>
        </div>
        <p class="text-sm text-wegs-muted">
          Manage Owner and Staff access. The last remaining Owner cannot be removed.
        </p>
      </div>

      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-xl bg-wegs-accent px-4 py-2.5 text-sm font-semibold text-wegs-bg hover:bg-wegs-accent-hover"
        @click="openCreate"
      >
        <Plus class="h-4 w-4" />
        <span>Add Account</span>
      </button>
    </header>

    <p
      v-if="actionError"
      class="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
      role="alert"
    >
      {{ actionError }}
    </p>

    <StateCard v-if="loading" variant="loading" title="Loading accounts..." />
    <StateCard
      v-else-if="errorMessage"
      variant="error"
      title="Failed to load accounts"
      :description="errorMessage"
      retryable
      @retry="loadUsers"
    />
    <StateCard
      v-else-if="users.length === 0"
      variant="empty"
      title="No accounts found"
      description="Create an Owner or Staff account to get started."
    />

    <div v-else class="overflow-x-auto rounded-2xl border border-wegs-border bg-wegs-surface">
      <table class="w-full min-w-[600px] text-left text-sm">
        <thead class="border-b border-wegs-border text-xs font-semibold text-wegs-muted uppercase">
          <tr>
            <th class="px-5 py-3.5">Name</th>
            <th class="px-5 py-3.5">Username</th>
            <th class="px-5 py-3.5">Role</th>
            <th class="px-5 py-3.5">Created</th>
            <th class="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-wegs-border">
          <tr v-for="user in users" :key="user.id" class="hover:bg-wegs-surface-elevated/50">
            <td class="px-5 py-4 font-semibold text-wegs-text">{{ user.name }}</td>
            <td class="px-5 py-4 font-mono text-xs text-wegs-muted">@{{ user.username }}</td>
            <td class="px-5 py-4">
              <span
                :class="[
                  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase',
                  user.role === 'owner'
                    ? 'bg-wegs-accent/15 text-wegs-accent'
                    : 'bg-wegs-surface-elevated text-wegs-muted',
                ]"
              >
                <ShieldCheck v-if="user.role === 'owner'" class="h-3.5 w-3.5" />
                {{ user.role }}
              </span>
            </td>
            <td class="px-5 py-4 text-xs text-wegs-muted">{{ formatDate(user.created_at) }}</td>
            <td class="px-5 py-4">
              <div class="flex justify-end gap-2">
                <button
                  type="button"
                  class="inline-flex items-center gap-1 rounded-xl border border-wegs-border px-3 py-1.5 text-xs font-semibold text-wegs-muted hover:text-wegs-text"
                  @click="openEdit(user)"
                >
                  <Pencil class="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  :disabled="isLastOwner(user)"
                  :title="isLastOwner(user) ? 'Cannot remove the last Owner' : 'Delete account'"
                  class="inline-flex items-center justify-center rounded-xl border border-wegs-border p-1.5 text-wegs-muted hover:border-red-500/40 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Delete account"
                  @click="handleDelete(user)"
                >
                  <Trash2 class="h-3.5 w-3.5" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <StaffFormModal
      v-if="showModal"
      :user="editingUser"
      :is-last-owner="editingUser ? isLastOwner(editingUser) : false"
      @close="showModal = false"
      @saved="handleSaved"
    />
  </div>
</template>
