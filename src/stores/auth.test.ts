import { describe, it, expect, beforeEach } from 'vitest'
import { useAuthStore } from '@/stores/auth'

describe('useAuthStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.setState({ user: null })
  })

  it('初始 user 为 null', () => {
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('setUser 设置 user', () => {
    const user = {
      id: 1,
      email: 'a@b.c',
      created_at: '2026-06-01T00:00:00Z',
      locale: 'zh-CN',
      theme: 'auto',
      prefs: {},
    }
    useAuthStore.getState().setUser(user)
    expect(useAuthStore.getState().user).toEqual(user)
  })

  it('clear 重置 user', () => {
    useAuthStore.getState().setUser({ id: 1, email: 'a', created_at: '', locale: 'zh-CN', theme: 'auto', prefs: {} })
    useAuthStore.getState().clear()
    expect(useAuthStore.getState().user).toBeNull()
  })
})
