import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useAnalytics } from '@/lib/analytics'
import * as api from '@/lib/api'

vi.mock('@/lib/api', () => ({
  api: {
    reportEvent: vi.fn().mockResolvedValue({ status: 'accepted' }),
  },
}))

describe('useAnalytics', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('暴露语义化方法', () => {
    const { result } = renderHook(() => useAnalytics())
    expect(typeof result.current.like).toBe('function')
    expect(typeof result.current.unlike).toBe('function')
    expect(typeof result.current.favorite).toBe('function')
    expect(typeof result.current.unfavorite).toBe('function')
    expect(typeof result.current.follow).toBe('function')
    expect(typeof result.current.unfollow).toBe('function')
    expect(typeof result.current.share).toBe('function')
    expect(typeof result.current.search).toBe('function')
    expect(typeof result.current.clickOutbound).toBe('function')
    expect(typeof result.current.readStart).toBe('function')
    expect(typeof result.current.readDwell).toBe('function')
  })

  it('like 调用 reportEvent 一次', async () => {
    const { result } = renderHook(() => useAnalytics())
    result.current.like(42)
    // 给微任务一个 tick
    await new Promise((r) => setTimeout(r, 10))
    expect(api.api.reportEvent).toHaveBeenCalledTimes(1)
    const call = vi.mocked(api.api.reportEvent).mock.calls[0][0]
    expect(call.type).toBe('like')
    expect(call.target_id).toBe(42)
    expect(call.target_type).toBe('post')
  })

  it('search 事件带元数据', async () => {
    const { result } = renderHook(() => useAnalytics())
    result.current.search('rust', 12)
    await new Promise((r) => setTimeout(r, 10))
    const call = vi.mocked(api.api.reportEvent).mock.calls[0][0]
    expect(call.type).toBe('search')
    expect(call.meta?.q).toBe('rust')
    expect(call.meta?.result_count).toBe(12)
  })

  it('readStart + readDwell 计算 dwell_ms', async () => {
    const { result } = renderHook(() => useAnalytics())
    result.current.readStart(99)
    await new Promise((r) => setTimeout(r, 30))
    result.current.readDwell(99)
    await new Promise((r) => setTimeout(r, 10))
    // 应该有 2 个事件：read_start + read_dwell
    expect(api.api.reportEvent).toHaveBeenCalledTimes(2)
    const dwellCall = vi.mocked(api.api.reportEvent).mock.calls[1][0]
    expect(dwellCall.type).toBe('read_dwell')
    expect(dwellCall.meta?.dwell_ms).toBeGreaterThan(20)
  })
})
