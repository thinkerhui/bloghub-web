import { useParams } from 'react-router-dom'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { mockBlogs, mockPosts } from '@/data/mock'
import { ArticleCard } from '@/components/business/ArticleCard'
import { Button } from '@/components/primitives/Button'
import { EmptyState } from '@/components/primitives/EmptyState'
import { api } from '@/lib/api'
import { toast } from '@/components/system/Toast'

export function BlogPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const blog = mockBlogs.find((b) => b.id === Number(id))
  const [following, setFollowing] = useState(false)
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set())
  const [favIds, setFavIds] = useState<Set<number>>(new Set())

  if (!blog) return <EmptyState title="博客不存在" />

  const posts = mockPosts.filter((p) => p.blog_id === blog.id)

  const toggle = <T,>(set: Set<T>, value: T): Set<T> => {
    const next = new Set(set)
    if (next.has(value)) next.delete(value)
    else next.add(value)
    return next
  }

  async function toggleFollow() {
    const next = !following
    setFollowing(next)
    try {
      if (next) await api.follow(blog!.id)
      else await api.unfollow(blog!.id)
      toast.success(next ? '已关注' : '已取消关注')
    } catch {
      setFollowing(!next)  // 回滚
      toast.error('操作失败，已撤销')
    }
  }

  async function toggleFavorite(postId: number) {
    const wasFav = favIds.has(postId)
    setFavIds((s) => toggle(s, postId))
    try {
      if (!wasFav) await api.favorite(postId)
      else await api.unfavorite(postId)
      toast.success(wasFav ? '已取消收藏' : '已收藏')
    } catch {
      setFavIds((s) => toggle(s, postId))  // 回滚
      toast.error('操作失败，已撤销')
    }
  }

  return (
    <div className="max-w-container mx-auto space-y-5">
      <header className="border-b border-border-soft pb-4 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-serif text-h1 text-text">{blog.name}</h1>
            <p className="text-meta text-meta mt-1">
              {blog.platform} · {blog.language} · {blog.post_count ?? '—'} 篇文章
            </p>
          </div>
          <Button
            variant={following ? 'ghost' : 'primary'}
            size="md"
            onClick={toggleFollow}
            aria-pressed={following}
          >
            {following ? t('✓ Following') : t('+ Follow')}
          </Button>
        </div>
        {blog.description && (
          <p className="text-body text-text">{blog.description}</p>
        )}
        <a
          href={blog.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-meta text-amber hover:underline"
        >
          {blog.url} ↗
        </a>
      </header>

      <section className="grid tablet:grid-cols-2 desktop:grid-cols-3 gap-3">
        {posts.map((post) => (
          <ArticleCard
            key={post.id}
            item={{ post, blog }}
            variant="feed-small"
            liked={likedIds.has(post.id)}
            favorited={favIds.has(post.id)}
            following={following}
            onLike={() => setLikedIds((s) => toggle(s, post.id))}
            onFavorite={() => toggleFavorite(post.id)}
            onShare={() => {/* Phase 2 */}}
            onFollow={() => setFollowing(!following)}
            showFollow={false}
          />
        ))}
      </section>
    </div>
  )
}
