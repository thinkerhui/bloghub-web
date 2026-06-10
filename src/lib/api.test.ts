import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { ApiError, api } from '@/lib/api'

describe('ApiError', () => {
  it('构造时设置 status / detail / name', () => {
    const e = new ApiError(404, 'not_found')
    expect(e.status).toBe(404)
    expect(e.detail).toBe('not_found')
    expect(e.name).toBe('ApiError')
    expect(e.message).toBe('404 not_found')
  })
})

describe('api', () => {
  let fetchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    fetchMock = vi.fn()
    globalThis.fetch = fetchMock as unknown as typeof fetch
    // 清 cookie
    document.cookie = 'csrf_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('GET 请求不带 body', async () => {
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ ok: 1 }), { status: 200 }))
    await api.feed()
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/feed'),
      expect.objectContaining({ credentials: 'include' }),
    )
  })

  it('POST 自动加 Content-Type: application/json', async () => {
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ id: 1 }), { status: 200 }))
    await api.login({ email: 'a@b.c', password: 'password123' })
    const init = fetchMock.mock.calls[0][1] as RequestInit
    expect((init.headers as Record<string, string>)['Content-Type']).toBe('application/json')
    expect(init.method).toBe('POST')
    expect(init.body).toBe(JSON.stringify({ email: 'a@b.c', password: 'password123' }))
  })

  it('非 GET 请求有 csrf_token cookie 时自动加 X-CSRF-Token header', async () => {
    document.cookie = 'csrf_token=abc123; path=/'
    fetchMock.mockResolvedValueOnce(new Response('{}', { status: 200 }))
    await api.follow(1)
    const init = fetchMock.mock.calls[0][1] as RequestInit
    expect((init.headers as Record<string, string>)['X-CSRF-Token']).toBe('abc123')
  })

  it('401 时尝试 refresh 并重放', async () => {
    // 第一次 401，第二次 refresh 成功 200，第三次重放原请求 200
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ detail: 'expired' }), { status: 401 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ access_token: 'new' }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ following: true }), { status: 200 }))

    await api.follow(1)
    // 应该有 3 个 fetch：原请求 + refresh + 重放
    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(fetchMock.mock.calls[1][0]).toContain('/auth/refresh')
  })

  it('非 2xx 抛 ApiError', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: 'forbidden' }), { status: 403 }),
    )
    await expect(api.feed()).rejects.toThrow(ApiError)
  })

  it('204 响应返回 undefined', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }))
    const result = await api.logout()
    expect(result).toBeUndefined()
  })
})
