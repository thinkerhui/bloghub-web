/**
 * API client — fetch 封装
 *
 * 关键点：
 *  - base URL：dev 走 vite proxy（/api → localhost:8000），prod 走同域 /api
 *  - 默认 credentials: 'include'，让 cookie（access_token / refresh_token）自动带上
 *  - CSRF：读 csrf_token cookie，写 X-CSRF-Token header
 *  - 401 自动 refresh：捕获 401 → 调 /auth/refresh → 重放原请求 1 次
 *  - 错误：抛 ApiError，TanStack Query 用
 */

import type {
  Blog, Post, FeedItem, FeedResponse,
  User, UserEvent, MeStats, FeedbackIn,
} from '@/types/domain'

const BASE = import.meta.env.VITE_API_BASE || '/api/v1'

export class ApiError extends Error {
  status: number
  detail: string
  constructor(status: number, detail: string) {
    super(`${status} ${detail}`)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^|; )' + name + '=([^;]*)'))
  return match ? decodeURIComponent(match[2]) : null
}

// 内存中保存最近一次 refresh 的 refresh_token（httpOnly 拿不到时退化用）
let _lastRefreshToken: string | null = null

async function rawRequest(path: string, init: RequestInit = {}): Promise<Response> {
  const url = `${BASE}${path}`

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  }

  // CSRF：非安全方法自动加 header
  if (init.method && init.method !== 'GET' && init.method !== 'HEAD') {
    const csrf = getCookie('csrf_token')
    if (csrf) headers['X-CSRF-Token'] = csrf
  }

  return fetch(url, {
    credentials: 'include',
    ...init,
    headers,
  })
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  isRetry = false,
): Promise<T> {
  const res = await rawRequest(path, init)

  if (res.status === 401 && !isRetry && init.method !== undefined && init.method !== 'GET') {
    // 401 + 非 GET：尝试 refresh 一次
    const ok = await tryRefresh()
    if (ok) return request<T>(path, init, true)
  }

  if (!res.ok) {
    let detail = res.statusText
    try {
      const body = await res.json()
      detail = body.detail || detail
    } catch {
      /* not JSON */
    }
    throw new ApiError(res.status, detail)
  }

  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

async function tryRefresh(): Promise<boolean> {
  // 优先用 cookie 自带的 refresh_token（httpOnly，浏览器自动带）
  try {
    const res = await fetch(`${BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      // 注：refresh 是白名单，不需 CSRF
      body: _lastRefreshToken ? JSON.stringify({ refresh_token: _lastRefreshToken }) : '{}',
    })
    if (res.ok) {
      const data = await res.json()
      if (data.refresh_token) _lastRefreshToken = data.refresh_token
      return true
    }
  } catch {
    /* ignore */
  }
  return false
}

export const api = {
  // ===== Auth =====
  register: (body: { email: string; password: string }) =>
    request<{ access_token: string; refresh_token: string; expires_in: number }>('/auth/register', {
      method: 'POST', body: JSON.stringify(body),
    }),
  login: async (body: { email: string; password: string }) => {
    const r = await request<{ access_token: string; refresh_token: string; expires_in: number }>('/auth/login', {
      method: 'POST', body: JSON.stringify(body),
    })
    _lastRefreshToken = r.refresh_token
    return r
  },
  refresh: (refresh_token: string) =>
    request<{ access_token: string; refresh_token: string; expires_in: number }>('/auth/refresh', {
      method: 'POST', body: JSON.stringify({ refresh_token }),
    }),
  logout: () => { _lastRefreshToken = null; return request<void>('/auth/logout', { method: 'POST' }) },
  me: () => request<User>('/auth/me'),

  // ===== Content =====
  feed: (cursor?: string, limit = 20) =>
    request<FeedResponse>(`/feed?cursor=${cursor ?? ''}&limit=${limit}`),
  post: (id: number) => request<FeedItem>(`/posts/${id}`),
  blog: (id: number) => request<Blog>(`/blogs/${id}`),
  blogPosts: (id: number) => request<Post[]>(`/blogs/${id}/posts`),
  topics: () => request<{ items: Array<{ slug: string; name: string; post_count: number }> }>('/topics'),
  topic: (slug: string, cursor?: string) =>
    request<{ slug: string; name: string; items: FeedItem[]; next_cursor: string | null }>(`/topics/${slug}${cursor ? `?cursor=${cursor}` : ''}`),
  categories: () => request<{ items: Array<{ slug: string; name: string; description: string }> }>('/categories'),
  category: (slug: string) =>
    request<{ slug: string; name: string; description: string; items: FeedItem[] }>(`/categories/${slug}`),
  search: (q: string, type: 'all' | 'post' | 'blog' = 'all') =>
    request<{ query: string; posts: Post[]; blogs: Blog[] }>(`/search?q=${encodeURIComponent(q)}&type=${type}`),
  trendingBlogs: () => request<{ blogs: Blog[] }>('/trending'),
  trendingPosts: () => request<{ posts: Post[] }>('/trending/posts'),

  // ===== Me =====
  myStats: () => request<MeStats>('/me'),
  myFavorites: () => request<FeedItem[]>('/me/favorites'),
  myHistory: () => request<FeedItem[]>('/me/history'),
  myFollowing: () => request<Blog[]>('/me/following'),
  follow: (blogId: number) => request<{ following: boolean; blog_id: number }>(`/me/follow/${blogId}`, { method: 'POST' }),
  unfollow: (blogId: number) => request<{ following: boolean; blog_id: number }>(`/me/follow/${blogId}`, { method: 'DELETE' }),
  favorite: (postId: number) => request<{ favorited: boolean; post_id: number }>(`/me/favorite/${postId}`, { method: 'POST' }),
  unfavorite: (postId: number) => request<{ favorited: boolean; post_id: number }>(`/me/favorite/${postId}`, { method: 'DELETE' }),
  updatePrefs: (body: { theme?: 'auto' | 'light' | 'dark'; locale?: string; notify_following?: boolean }) =>
    request<User>('/me/prefs', { method: 'PATCH', body: JSON.stringify(body) }),

  // ===== Events =====
  reportEvent: (event: UserEvent) =>
    request<{ status: string }>('/events', { method: 'POST', body: JSON.stringify(event) }),

  // ===== Feedback =====
  submitFeedback: (body: FeedbackIn) =>
    request<{ id: number; type: string; status: string; created_at: string }>('/feedback', {
      method: 'POST', body: JSON.stringify(body),
    }),
}
