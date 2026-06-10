import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { useApiOrMock } from '@/lib/hooks'
import { api } from '@/lib/api'
import { Skeleton } from '@/components/primitives/Skeleton'
import { EmptyState } from '@/components/primitives/EmptyState'
import { ArticleCard } from '@/components/business/ArticleCard'
import type { FeedItem } from '@/types/domain'

export function HistoryPage() {
  const { data, isLoading } = useApiOrMock<FeedItem[]>(
    ['me', 'history'],
    () => api.myHistory(),
    [],
  )

  return (
    <div className="max-w-prose mx-auto space-y-4">
      <header className="flex items-center gap-2">
        <Clock size={20} strokeWidth={1.5} className="text-meta" />
        <h1 className="font-serif text-h1 text-text">浏览历史</h1>
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-card" />
          ))}
        </div>
      ) : !data || data.length === 0 ? (
        <EmptyState
          title="还没有浏览记录"
          description="点击文章卡片后会自动记录在这里。"
          action={
            <Link to="/" className="text-amber hover:underline">
              去首页看看
            </Link>
          }
        />
      ) : (
        <section className="space-y-3">
          {data.map((item) => (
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
