import { Link } from 'react-router-dom'
import type { FeedItem } from '@/types/domain'
import { cn } from '@/lib/cn'
import { Tag } from '@/components/primitives/Tag'
import { AuthorMeta } from './AuthorMeta'
import { ActionBar } from './ActionBar'
import { useAnalytics } from '@/lib/analytics'

export type ArticleCardVariant = 'feed-large' | 'feed-small' | 'list-item'

export interface ArticleCardProps {
  item: FeedItem
  variant?: ArticleCardVariant
  liked: boolean
  favorited: boolean
  following: boolean
  onLike: () => void
  onFavorite: () => void
  onShare: () => void
  onFollow: () => void
  showFollow?: boolean
}

const variantClass: Record<ArticleCardVariant, string> = {
  'feed-large': 'p-4 desktop:p-5',
  'feed-small': 'p-3 desktop:p-4',
  'list-item': 'p-3',
}

/**
 * ArticleCard — 博客文章卡片
 * 三种 variant：
 *   - feed-large : Hero / 桌面主推，左文右图布局
 *   - feed-small : 网格单元（平板双列 / 桌面右栏）
 *   - list-item  : 紧凑列表（关注博客更新 / 历史记录）
 *
 * 设计要点（DESIGN_STYLE §3-4）：
 *   - 1px 极浅暖灰边框，无阴影
 *   - 圆角 2px
 *   - 桌面悬停：背景 → hover 色，边框 → strong 色，**无位移**
 *   - ActionBar 固定于卡片底部
 */
export function ArticleCard({
  item, variant = 'feed-small',
  liked, favorited, following,
  onLike, onFavorite, onShare, onFollow,
  showFollow = false,
}: ArticleCardProps) {
  const { post, blog } = item
  const isLarge = variant === 'feed-large'
  const analytics = useAnalytics()

  // Phase 0+1：详情页暂未启用，点击标题直接打开原文（新标签页）
  function handleOpenOriginal(e: React.MouseEvent) {
    e.preventDefault()
    analytics.clickOutbound(post.id, post.url)
    // 给浏览器一点点时间把事件发出
    setTimeout(() => window.open(post.url, '_blank', 'noopener,noreferrer'), 50)
  }

  return (
    <article
      className={cn(
        'group relative flex flex-col',
        'bg-paper border border-border-soft rounded-card',
        'transition-colors duration-fast ease-standard',
        'hover:bg-hover hover:border-border-strong',
        variantClass[variant],
      )}
    >
      <div className="flex-1 min-w-0">
        {/* 博客名（小型） */}
        <div className="text-meta text-meta mb-1">
          <Link to={`/blog/${blog.id}`} className="hover:underline">
            {blog.name}
          </Link>
        </div>

        {/* 标题（衬线） — Phase 0+1：暂去掉详情页，点击直接打开原文 */}
        <h2
          className={cn(
            'font-serif font-semibold leading-tight text-text',
            isLarge ? 'text-h1' : 'text-h2',
            'mb-2',
          )}
        >
          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleOpenOriginal}
            className="hover:text-amber"
            style={{ textDecoration: 'none' }}
          >
            {post.title}
          </a>
        </h2>

        {/* 摘要（仅 large 显示） */}
        {isLarge && post.summary && (
          <p className="text-body text-text mb-2 line-clamp-3">{post.summary}</p>
        )}

        {/* 标签 */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {post.tags.slice(0, 3).map((tag) => (
              <Tag key={tag} interactive>{tag}</Tag>
            ))}
          </div>
        )}

        {/* 元信息 */}
        <AuthorMeta
          author={post.author}
          publishedAt={post.published_at}
          readTimeMin={post.read_time_min}
        />
      </div>

      <ActionBar
        liked={liked}
        favorited={favorited}
        following={following}
        onLike={onLike}
        onFavorite={onFavorite}
        onShare={onShare}
        onFollow={onFollow}
        showFollow={showFollow}
        className="mt-3"
      />
    </article>
  )
}
