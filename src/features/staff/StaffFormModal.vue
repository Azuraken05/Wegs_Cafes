<script setup lang="ts">
import { computed, ref } from 'vue'
import { X } from 'lucide-vue-next'
import { LastOwnerError } from '@/lib/inventory'
import { repositories } from '@/repositories'
import { createUserSchema, updateUserSchema } from '@/schemas'
import type { User, UserRole } from '@/types'

const props = defineProps<{
  user: User | null
  isLastOwner: boolean
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const isEdit = computed(() => props.user !== null)

const name = ref(props.user?.name ?? '')
const username = ref(props.user?.username ?? '')
const role = ref<UserRole>(props.user?.role ?? 'staff')
const errorMessage = ref<string | null>(null)
const saving = ref(false)

async function handleSubmit() {
  errorMessage.value = null

  if (isEdit.value && props.user) {
    const parsed = updateUserSchema.safeParse({
      name: name.value,
      username: username.value,
      role: role.value,
    })
    if (!parsed.success) {
      errorMessage.value = parsed.error.issues[0]?.message ?? 'Invalid account details.'
      return
    }

    saving.value = true
    try {
      await repositories.users.update(props.user.id, parsed.data)
      emit('saved')
    } catch (err) {
      errorMessage.value =
        err instanceof LastOwnerError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Failed to update account.'
    } finally {
      saving.value = false
    }
    return
  }

  const parsed = createUserSchema.safeParse({
    firebase_uid: `mock_uid_${Date.now()}`,
    name: name.value,
    username: username.value,
    role: role.value,
  })
  if (!parsed.success) {
    errorMessage.value = parsed.error.issues[0]?.message ?? 'Invalid account details.'
    return
  }

  saving.value = true
  try {
    await repositories.users.create(parsed.data)
    emit('saved')
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to create account.'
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
    :aria-label="isEdit ? 'Edit Account' : 'Add Account'"
    @click.self="emit('close')"
  >
    <div
      class="w-full max-w-md space-y-5 rounded-3xl border border-wegs-border bg-wegs-surface p-6 shadow-2xl"
    >
      <div class="flex items-center justify-between">
        <h2 class="font-display text-2xl font-bold text-wegs-text">
          {{ isEdit ? 'Edit Account' : 'Add Account' }}
        </h2>
        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-xl text-wegs-muted hover:text-wegs-text"
          aria-label="Close modal"
          @click="emit('close')"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
        <div class="space-y-1.5">
          <label for="usr-name" class="block text-xs font-semibold text-wegs-text">Full Name</label>
          <input
            id="usr-name"
            v-model="name"
            type="text"
            placeholder="e.g. Alex Cruz"
            class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
          />
        </div>

        <div class="space-y-1.5">
          <label for="usr-username" class="block text-xs font-semibold text-wegs-text">
            Username
          </label>
          <input
            id="usr-username"
            v-model="username"
            type="text"
            placeholder="e.g. alex"
            class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text placeholder:text-wegs-muted focus:border-wegs-accent focus:outline-none"
          />
        </div>

        <div class="space-y-1.5">
          <label for="usr-role" class="block text-xs font-semibold text-wegs-text">Role</label>
          <select
            id="usr-role"
            v-model="role"
            :disabled="isLastOwner"
            class="w-full rounded-xl border border-wegs-border bg-wegs-bg px-4 py-2.5 text-sm text-wegs-text focus:border-wegs-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="staff">Staff</option>
            <option value="owner">Owner</option>
          </select>
          <p v-if="isLastOwner" class="text-[11px] text-amber-300">
            The last Owner cannot be demoted to Staff.
          </p>
        </div>

        <p v-if="!isEdit" class="rounded-xl bg-wegs-bg px-3 py-2 text-[11px] text-wegs-muted">
          Mock mode: creates a user record with a placeholder Firebase UID (real Firebase Auth
          provisioning is connected in Phase 11).
        </p>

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
            class="rounded-xl bg-wegs-accent px-5 py-2.5 text-sm font-semibold text-wegs-bg hover:bg-wegs-accent-hover disabled:opacity-60"
          >
            {{ saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Account' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
