import { Link } from 'react-router-dom'
import { Bookmark } from 'lucide-react'
import { useApiOrMock } from '@/lib/hooks'
import { api } from '@/lib/api'
import { Skeleton } from '@/components/primitives/Skeleton'
import { EmptyState } from '@/components/primitives/EmptyState'
import { ArticleCard } from '@/components/business/ArticleCard'
import type { FeedItem } from '@/types/domain'

export function FavoritesPage() {
  const { data, isLoading } = useApiOrMock<FeedItem[]>(
    ['me', 'favorites'],
    () => api.myFavorites(),
    [],
  )

  return (
    <div className="max-w-prose mx-auto space-y-4">
      <header className="flex items-center gap-2">
        <Bookmark size={20} strokeWidth={1.5} className="text-meta" />
        <h1 className="font-serif text-h1 text-text">收藏</h1>
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-card" />
          ))}
        </div>
      ) : !data || data.length === 0 ? (
        <EmptyState
          title="还没有收藏"
          description="在文章卡片上点击收藏图标后会出现在这里。"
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
              favorited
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
