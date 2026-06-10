import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '@/lib/api'
import { useAuthStore } from './auth'

export type ThemeMode = 'auto' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

interface ThemeState {
  mode: ThemeMode
  resolved: ResolvedTheme
  setMode: (mode: ThemeMode) => void
  _resolve: () => void
}

function systemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(mode: ThemeMode): ResolvedTheme {
  const resolved = mode === 'auto' ? systemTheme() : mode
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', resolved)
  }
  return resolved
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'auto',
      resolved: 'light',
      setMode: (mode) => {
        const resolved = applyTheme(mode)
        set({ mode, resolved })
        // 已登录 → 同步到服务器（best-effort，失败也不影响本地）
        if (useAuthStore.getState().user) {
          api.updatePrefs({ theme: mode }).catch(() => {
            // 静默失败：网络/服务器问题不影响 UI
          })
        }
      },
      _resolve: () => {
        const current = get().mode
        const resolved: ResolvedTheme = current === 'auto' ? systemTheme() : current
        set({ resolved })
      },
    }),
    {
      name: 'bloghub.theme',
      onRehydrateStorage: () => (state) => {
        if (state) applyTheme(state.mode)
      },
    },
  ),
)

// 监听系统主题变化（auto 模式时实时跟随）
if (typeof window !== 'undefined') {
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  mq.addEventListener('change', () => {
    const { mode, _resolve } = useThemeStore.getState()
    if (mode === 'auto') {
      applyTheme('auto' as ThemeMode)
      _resolve()
    }
  })
}
