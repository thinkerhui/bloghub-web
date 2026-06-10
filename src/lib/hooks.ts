/**
 * Hook: 当 API 不可用（vite proxy 没起 / 后端没跑）时回退到 mock。
 * Phase 1 应去掉 mock fallback，纯走 API。
 */

import { useQuery, type UseQueryOptions } from '@tanstack/react-query'
import { mockFeed, mockBlogs, mockPosts } from '@/data/mock'
import { ApiError } from '@/lib/api'

/** 通用 fetch hook：API 不可用时 fallback 到 mock */
export function useApiOrMock<T>(
  key: readonly unknown[],
  fetcher: () => Promise<T>,
  fallback: T,
  options?: Omit<UseQueryOptions<T, ApiError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery<T, ApiError>({
    queryKey: key,
    queryFn: async () => {
      try {
        return await fetcher()
      } catch (e) {
        if (e instanceof ApiError && (e.status === 0 || e.status >= 500)) {
          // 网络 / 后端挂了：dev 模式回退到 mock，避免阻塞 UI
          if (import.meta.env.DEV) {
            // eslint-disable-next-line no-console
            console.warn(`[useApiOrMock] ${String(key)} failed (${e.detail}), using mock fallback`)
            return fallback
          }
        }
        throw e
      }
    },
    ...options,
  })
}

export const mockHelpers = {
  feed: () => mockFeed,
  blog: (id: number) => mockBlogs.find((b) => b.id === id),
  post: (id: number) => {
    const post = mockPosts.find((p) => p.id === id)
    if (!post) return undefined
    const blog = mockBlogs.find((b) => b.id === post.blog_id)
    return blog ? { post, blog } : undefined
  },
}
