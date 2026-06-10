import { useSearchParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Search } from 'lucide-react'
import { useApiOrMock } from '@/lib/hooks'
import { api } from '@/lib/api'
import { ArticleCard } from '@/components/business/ArticleCard'
import { SearchBar } from '@/components/business/SearchBar'
import { Skeleton } from '@/components/primitives/Skeleton'
import { EmptyState } from '@/components/primitives/EmptyState'
import { useAnalytics } from '@/lib/analytics'
import type { FeedItem } from '@/types/domain'

export function SearchPage() {
  const { t } = useTranslation()
  const analytics = useAnalytics()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''

  const { data, isLoading } = useApiOrMock<{ posts: any[]; blogs: any[] }>(
    ['search', q],
    () => api.search(q, 'all'),
    { posts: [], blogs: [] },
  )

  // 用搜索结果的文章 + 博客，拼成 FeedItem 形态
  const items: FeedItem[] = (data?.posts ?? []).map((p: any) => ({
    post: p,
    blog: data!.blogs.find((b: any) => b.id === p.blog_id) ?? { id: 0, name: '—', url: '', language: 'zh', topics: [] },
  }))

  // 报告 search 事件（结果数）
  if (q && !isLoading) {
    analytics.search(q, items.length)
  }

  return (
    <div className="space-y-4">
      <SearchBar
        initialValue={q}
        onSubmit={(next) => setParams({ q: next })}
      />

      <header>
        <h1 className="font-serif text-h1 text-text mb-1">{t('Search Results')}</h1>
        <p className="text-meta text-meta">
          关键词 <span className="text-amber">"{q}"</span> · {items.length} 条结果
        </p>
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-card" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Search size={48} strokeWidth={1.5} />}
          title="没有相关结果"
          description="试试换个关键词，或去探索页找灵感。"
          action={
            <Link to="/explore" className="text-amber hover:underline">
              去探索页
            </Link>
          }
        />
      ) : (
        <section className="space-y-3">
          {items.map((item) => (
            <ArticleCard
              key={item.post.id}
              item={item}
              variant="list-item"
              liked={false}
              favorited={false}
              following={false}
              onLike={() => {}}
              onFavorite={() => {}}
              onShare={() => {}}
              onFollow={() => {}}
              showFollow={false}
            />
          ))}
        </section>
      )}
    </div>
  )
}
