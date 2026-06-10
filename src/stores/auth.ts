import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types/domain'

interface AuthState {
  user: User | null
  setUser: (user: User | null) => void
  clear: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clear: () => set({ user: null }),
    }),
    {
      name: 'bloghub.auth',
      // 只持久化 user 信息（不存敏感 token —— token 在 httpOnly cookie）
      partialize: (state) => ({ user: state.user }),
    },
  ),
)
