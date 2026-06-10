/**
 * 领域类型 —— 与 FastAPI Pydantic schema 对齐
 * Phase 0 用本地类型，Phase 1 接 API 时与 OpenAPI 对齐
 */

export interface Blog {
  id: number
  name: string
  url: string
  platform: string | null
  description: string | null
  language: string
  topics: string[]
  favicon_url: string | null
  post_count: number | null
  last_post_at: string | null
}

export interface Post {
  id: number
  blog_id: number
  blog_name: string
  title: string
  url: string
  published_at: string | null
  author: string | null
  summary: string | null
  tags: string[]
  word_count: number | null
  read_time_min: number | null
  language: string
  is_featured: boolean
  popularity_score: number
}

export interface FeedItem {
  post: Post
  blog: Blog
}

export interface FeedResponse {
  items: FeedItem[]
  next_cursor: string | null
}

export interface User {
  id: number
  email: string
  created_at: string
  locale: string
  theme: string
  prefs: {
    theme?: 'auto' | 'light' | 'dark'
    locale?: string
    notify_following?: boolean
  }
}

export interface MeStats {
  following_count: number
  favorites_count: number
  read_count: number
}

export interface FeedbackIn {
  type: 'submit_blog' | 'bug' | 'suggestion' | 'other'
  payload: Record<string, unknown>
}

export type EventType =
  | 'like'
  | 'unlike'
  | 'favorite'
  | 'unfavorite'
  | 'share'
  | 'click_outbound'
  | 'follow'
  | 'unfollow'
  | 'search'
  | 'read_start'
  | 'read_dwell'
  | 'feedback_submit'

export interface UserEvent {
  type: EventType
  target_id?: number
  target_type?: 'post' | 'blog' | 'topic' | 'search' | 'feedback'
  dwell_ms?: number
  meta?: Record<string, unknown>
}
