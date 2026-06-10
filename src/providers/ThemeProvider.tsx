import { useEffect, type ReactNode } from 'react'
import { useThemeStore } from '@/stores/theme'

/**
 * ThemeProvider
 * 把 useThemeStore 暴露的 mode 应用到 <html data-theme>。
 * 不包裹任何 UI，仅触发副作用。
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const setMode = useThemeStore((s) => s.setMode)
  const mode = useThemeStore((s) => s.mode)

  // 首挂载时根据 store 中持久化的 mode 应用一次
  useEffect(() => {
    setMode(mode)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <>{children}</>
}
