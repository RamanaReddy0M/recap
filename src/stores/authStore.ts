import { create } from 'zustand'
import type { AuthUser } from '@/types/fathom'
import { clearStoredApiKey } from '@/lib/storedApiKey'

interface AuthState {
  token: string | null
  user: AuthUser | null
  connect: (token: string, user: AuthUser) => void
  disconnect: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  connect: (token, user) => set({ token, user }),
  disconnect: () => {
    clearStoredApiKey()
    set({ token: null, user: null })
  },
}))
