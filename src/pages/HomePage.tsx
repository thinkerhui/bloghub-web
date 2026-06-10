import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { mockFeed } from '@/data/mock'
import { ArticleCard } from '@/components/business/ArticleCard'
import { SearchBar } from '@/components/business/SearchBar'
import { EmptyState } from '@/components/primitives/EmptyState'
import { Skeleton } from '@/components/primitives/Skeleton'
import { toast } from '@/components/system/Toast'
import { useAnalytics } from '@/lib/analytics'
import { api } from '@/lib/api'

export function HomePage() {
  const { t } = useTranslation()
  const analytics = useAnalytics()
  const [loading] = useState(false)
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set())
  const [favIds, setFavIds] = useState<Set<number>>(new Set())
  const [followedBlogs, setFollowedBlogs] = useState<Set<number>>(new Set())

  const featured = mockFeed.find((f) => f.post.is_featured) ?? mockFeed[0]
  const rest = mockFeed.filter((f) => f !== featured)

  const toggle = <T,>(set: Set<T>, value: T): Set<T> => {
    const next = new Set(set)
    if (next.has(value)) next.delete(value)
    else next.add(value)
    return next
  }

  async function persistLike(postId: number, liked: boolean) {
    // Phase 0 stub: 后端无 /api/v1/me/like，仅前端 toggle + analytics
    // Phase 1 接 api.like(postId) / api.unlike(postId)
    void liked
    void postId
  }

  async function persistFavorite(postId: number, favorited: boolean) {
    try {
      if (favorited) await api.favorite(postId)
      else await api.unfavorite(postId)
    } catch {
      // 回滚
      setFavIds((s) => toggle(s, postId))
      toast.error('操作失败，已撤销')
    }
  }

  async function persistFollow(blogId: number, followed: boolean) {
    try {
      if (followed) await api.follow(blogId)
      else await api.unfollow(blogId)
    } catch {
      setFollowedBlogs((s) => toggle(s, blogId))
      toast.error('操作失败，已撤销')
    }
  }

  function onLike(postId: number) {
    setLikedIds((s) => toggle(s, postId))
    const wasLiked = likedIds.has(postId)
    toast.success(wasLiked ? '已取消点赞' : '已点赞')
    void persistLike(postId, !wasLiked)
    if (wasLiked) analytics.unlike(postId)
    else analytics.like(postId)
  }

  function onFavorite(postId: number) {
    setFavIds((s) => toggle(s, postId))
    const wasFav = favIds.has(postId)
    toast.success(wasFav ? '已取消收藏' : '已收藏')
    void persistFavorite(postId, !wasFav)
    if (wasFav) analytics.unfavorite(postId)
    else analytics.favorite(postId)
  }

  function onFollow(blogId: number) {
    setFollowedBlogs((s) => toggle(s, blogId))
    const wasFollowing = followedBlogs.has(blogId)
    toast.success(wasFollowing ? '已取消关注' : '已关注')
    void persistFollow(blogId, !wasFollowing)
    if (wasFollowing) analytics.unfollow(blogId)
    else analytics.follow(blogId)
  }

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-64 w-full rounded-card" />
        <div className="grid tablet:grid-cols-2 desktop:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-card" />
          ))}
        </div>
      </div>
    )
  }

  if (mockFeed.length === 0) {
    return <EmptyState title={t('Nothing here yet')} />
  }

  return (
    <div className="space-y-4">
      {/* 搜索框（手机置顶） */}
      <div className="desktop:hidden">
        <SearchBar />
      </div>

      <header>
        <h1 className="font-serif text-h1 text-text mb-1">{t('For You')}</h1>
        <p className="text-meta text-meta">{t("This Week's Pick")}</p>
      </header>

      {/* Hero — 精选大卡 */}
      {featured && (
        <ArticleCard
          item={featured}
          variant="feed-large"
          liked={likedIds.has(featured.post.id)}
          favorited={favIds.has(featured.post.id)}
          following={followedBlogs.has(featured.blog.id)}
          onLike={() => onLike(featured.post.id)}
          onFavorite={() => onFavorite(featured.post.id)}
          onShare={() => {/* Phase 2: Web Share API */}}
          onFollow={() => onFollow(featured.blog.id)}
          showFollow
        />
      )}

      {/* 推荐流 */}
      <section
        aria-label="推荐流"
        className="grid tablet:grid-cols-2 desktop:grid-cols-3 gap-3"
      >
        {rest.map((item) => (
          <ArticleCard
            key={item.post.id}
            item={item}
            variant="feed-small"
            liked={likedIds.has(item.post.id)}
            favorited={favIds.has(item.post.id)}
            following={followedBlogs.has(item.blog.id)}
            onLike={() => onLike(item.post.id)}
            onFavorite={() => onFavorite(item.post.id)}
            onShare={() => {/* Phase 2: Web Share API */}}
            onFollow={() => onFollow(item.blog.id)}
            showFollow
          />
        ))}
      </section>

      <p className="text-center text-meta text-meta py-4">
        {t("You've reached the end")}
      </p>
    </div>
  )
}
