/**
 * useAnalytics — 行为事件埋点 hook
 *
 * 能力：
 *  - 队列：失败时入队，1s 后重试
 *  - 内存上限：1000 条，超出 drop 最早的
 *  - 静默失败：永远不影响 UI
 *  - 自动带 user_id（从 authStore 读）
 *  - 离线时（navigator.onLine === false）直接入队，下次在线时 flush
 *
 * 用法：
 *   const analytics = useAnalytics()
 *   <button onClick={() => analytics.click('like', post.id, 'post')}>...
 *   // 或：
 *   useEffect(() => { analytics.readStart(post.id, 'post') }, [post.id])
 */

import { useCallback, useRef } from 'react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import type { EventType } from '@/types/domain'

interface QueuedEvent {
  type: EventType
  target_id?: number
  target_type?: string
  dwell_ms?: number
  meta?: Record<string, unknown>
  ts: number
}

const MAX_QUEUE = 1000
const FLUSH_INTERVAL = 5000

const queue: QueuedEvent[] = []

function getAnonId(): string {
  let id = localStorage.getItem('bloghub.anon_id')
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem('bloghub.anon_id', id)
  }
  return id
}

async function flush() {
  if (queue.length === 0) return
  if (typeof navigator !== 'undefined' && !navigator.onLine) return

  const batch = queue.splice(0, 10)  // 一次最多 10 条
  await Promise.allSettled(
    batch.map((e) =>
      api.reportEvent({
        type: e.type,
        target_id: e.target_id,
        target_type: e.target_type as 'post' | 'blog' | 'topic' | 'search' | 'feedback' | undefined,
        dwell_ms: e.dwell_ms,
        meta: { ...e.meta, anon_id: getAnonId(), ts: e.ts },
      }).catch(() => {
        // 失败 → 重新入队
        queue.unshift(...batch)
        throw e
      }),
    ),
  )
}

// 后台定时 flush
if (typeof window !== 'undefined') {
  setInterval(flush, FLUSH_INTERVAL)
  window.addEventListener('online', flush)
}

export function useAnalytics() {
  const userId = useAuthStore((s) => s.user?.id ?? null)
  const startRef = useRef<number | null>(null)

  const enqueue = useCallback(
    (event: Omit<QueuedEvent, 'ts'>) => {
      if (queue.length >= MAX_QUEUE) queue.shift()
      queue.push({ ...event, ts: Date.now() })
      // 立即尝试 flush
      void flush()
    },
    [],
  )

  const track = useCallback(
    (type: EventType, targetId?: number, targetType?: string, meta?: Record<string, unknown>) => {
      enqueue({
        type,
        target_id: targetId,
        target_type: targetType,
        meta: { ...meta, user_id: userId },
      })
    },
    [enqueue, userId],
  )

  return {
    like: (postId: number) => track('like', postId, 'post'),
    unlike: (postId: number) => track('unlike', postId, 'post'),
    favorite: (postId: number) => track('favorite', postId, 'post'),
    unfavorite: (postId: number) => track('unfavorite', postId, 'post'),
    follow: (blogId: number) => track('follow', blogId, 'blog'),
    unfollow: (blogId: number) => track('unfollow', blogId, 'blog'),
    share: (postId: number) => track('share', postId, 'post'),
    clickOutbound: (postId: number, url: string) =>
      track('click_outbound', postId, 'post', { url }),
    search: (q: string, resultCount: number) =>
      track('search', undefined, 'search', { q, result_count: resultCount }),
    feedbackSubmit: (type: string) =>
      track('feedback_submit', undefined, 'feedback', { type }),
    readStart: (postId: number, targetType: string = 'post') => {
      startRef.current = Date.now()
      track('read_start', postId, targetType)
    },
    readDwell: (postId: number, targetType: string = 'post') => {
      if (startRef.current) {
        const dwell = Date.now() - startRef.current
        startRef.current = null
        track('read_dwell', postId, targetType, { dwell_ms: dwell })
      }
    },
  }
}
