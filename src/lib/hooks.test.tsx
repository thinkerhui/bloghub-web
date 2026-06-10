/**
 * useApiOrMock 单元测试
 * 需要 QueryClientProvider 包裹
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { type ReactNode } from 'react'
import { useApiOrMock } from '@/lib/hooks'
import { ApiError } from '@/lib/api'

function makeWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  )
}

describe('useApiOrMock', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('fetcher 成功时返回 fetcher 结果', async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true })
    const { result } = renderHook(
      () => useApiOrMock(['test', 1], fetcher, 'FALLBACK'),
      { wrapper: makeWrapper() },
    )
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual({ ok: true })
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it('fetcher 5xx 抛错时回退到 mock', async () => {
    const fetcher = vi.fn().mockRejectedValue(new ApiError(500, 'server down'))
    const { result } = renderHook(
      () => useApiOrMock(['test', 2], fetcher, 'FALLBACK'),
      { wrapper: makeWrapper() },
    )
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toBe('FALLBACK')
  })

  it('fetcher 4xx 抛错时**不**回退，原样抛出', async () => {
    const fetcher = vi.fn().mockRejectedValue(new ApiError(404, 'not found'))
    const { result } = renderHook(
      () => useApiOrMock(['test', 3], fetcher, 'FALLBACK'),
      { wrapper: makeWrapper() },
    )
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error?.status).toBe(404)
  })
})
