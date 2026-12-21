import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { repositories } from '@/repositories'
import { loginSchema } from '@/schemas'
import type { User } from '@/types'

const SESSION_KEY = 'wegs_mock_auth_user'

interface MockCredential {
  password: string
  firebaseUid: string
}

const MOCK_CREDENTIALS: Record<string, MockCredential> = {
  'owner@wegs.local': { password: 'owner123', firebaseUid: 'mock_uid_owner_1' },
  'staff@wegs.local': { password: 'staff123', firebaseUid: 'mock_uid_staff_1' },
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const loading = ref(false)
  const initialized = ref(false)

  const isAuthenticated = computed(() => user.value !== null)
  const isOwner = computed(() => user.value?.role === 'owner')
  const isStaff = computed(() => user.value?.role === 'staff')

  function restoreSession(): void {
    if (initialized.value) return
    initialized.value = true
    try {
      const raw = sessionStorage.getItem(SESSION_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as User
      if (parsed && typeof parsed.id === 'string' && (parsed.role === 'owner' || parsed.role === 'staff')) {
        user.value = parsed
      }
    } catch {
      sessionStorage.removeItem(SESSION_KEY)
    }
  }

  async function login(email: string, password: string): Promise<User> {
    const parsed = loginSchema.parse({ email, password })
    loading.value = true
    try {
      const cred = MOCK_CREDENTIALS[parsed.email.toLowerCase()]
      if (!cred || cred.password !== parsed.password) {
        throw new Error('Invalid email or password.')
      }

      const account = await repositories.users.getByFirebaseUid(cred.firebaseUid)
      if (!account) {
        throw new Error('Account record not found.')
      }

      user.value = account
      initialized.value = true
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(account))
      return account
    } finally {
      loading.value = false
    }
  }

  function logout(): void {
    user.value = null
    sessionStorage.removeItem(SESSION_KEY)
  }

  return {
    user,
    loading,
    isAuthenticated,
    isOwner,
    isStaff,
    restoreSession,
    login,
    logout,
  }
})
