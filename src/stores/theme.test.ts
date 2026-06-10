import { describe, it, expect, beforeEach } from 'vitest'
import { useThemeStore } from '@/stores/theme'

describe('useThemeStore', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('data-theme')
    useThemeStore.setState({ mode: 'auto', resolved: 'light' })
  })

  it('初始 mode=auto', () => {
    expect(useThemeStore.getState().mode).toBe('auto')
  })

  it('setMode("light") 应用 data-theme="light"', () => {
    useThemeStore.getState().setMode('light')
    expect(useThemeStore.getState().mode).toBe('light')
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })

  it('setMode("dark") 应用 data-theme="dark"', () => {
    useThemeStore.getState().setMode('dark')
    expect(useThemeStore.getState().mode).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })

  it('setMode("auto") 跟随系统（matchMedia 模拟为 light）', () => {
    useThemeStore.getState().setMode('auto')
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })
})
