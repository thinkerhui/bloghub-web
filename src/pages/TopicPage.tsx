import { useParams, Link } from 'react-router-dom'
import { Tag } from 'lucide-react'
import { useApiOrMock } from '@/lib/hooks'
import { api } from '@/lib/api'
import { mockHelpers } from '@/lib/hooks'
import { ArticleCard } from '@/components/business/ArticleCard'
import { Skeleton } from '@/components/primitives/Skeleton'
import { EmptyState } from '@/components/primitives/EmptyState'
import type { FeedItem } from '@/types/domain'

export function TopicPage() {
  const { slug = '' } = useParams<{ slug: string }>()

  const { data, isLoading } = useApiOrMock<{ items: FeedItem[]; name: string }>(
    ['topic', slug],
    async () => {
      const res = await api.topic(slug)
      return { items: res.items, name: res.name }
    },
    {
      items: (mockHelpers.feed() ?? []).filter((f) => f.post.tags.includes(slug)),
      name: slug,
    },
    { enabled: !!slug },
  )

  const items = data?.items ?? []

  return (
    <div className="space-y-4">
      <header className="border-b border-border-soft pb-3">
        <div className="flex items-center gap-2 text-meta text-meta mb-1">
          <Tag size={16} strokeWidth={1.5} />
          <span>专题</span>
        </div>
        <h1 className="font-serif text-h1 text-text capitalize">{slug}</h1>
        <p className="text-meta text-meta mt-1">
          与「{slug}」相关的文章 · 共 {items.length} 篇
        </p>
      </header>

      {isLoading ? (
        <div className="grid tablet:grid-cols-2 desktop:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-card" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="暂无内容"
          description="这个专题下还没有文章。"
          action={<Link to="/explore" className="text-amber hover:underline">回到探索</Link>}
        />
      ) : (
        <section className="grid tablet:grid-cols-2 desktop:grid-cols-3 gap-3">
          {items.map((item) => (
            <ArticleCard
              key={item.post.id}
              item={item}
              variant="feed-small"
              liked={false}
              favorited={false}
              following={false}
              onLike={() => {}}
              onFavorite={() => {}}
              onShare={() => {}}
              onFollow={() => {}}
              showFollow
            />
          ))}
        </section>
      )}
    </div>
  )
}
