import { Heart, Bookmark, Share2, Plus, Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { IconButton } from '@/components/primitives/IconButton'
import { cn } from '@/lib/cn'

export interface ActionBarProps {
  liked: boolean
  favorited: boolean
  following: boolean
  onLike: () => void
  onFavorite: () => void
  onShare: () => void
  onFollow: () => void
  showFollow?: boolean
  className?: string
}

/**
 * ActionBar — 卡片底部固定动作栏（点赞 / 收藏 / 分享 / 关注博客）
 * 按设计指南 §5.2：
 *   - 点击时图标缩放 0.9→1.0（用 transform），无烟花 / 粒子
 *   - 激活态：线性 → 填充 + 点缀色（红/绿/琥珀），无背景框
 *   - 关注按钮：文字 `+ 关注` ↔ `✓ 已关注`，仅文字和图标变化
 *   - 移动端：44×44 最小可点击区
 */
export function ActionBar({
  liked, favorited, following,
  onLike, onFavorite, onShare, onFollow,
  showFollow = true,
  className,
}: ActionBarProps) {
  const { t } = useTranslation()

  return (
    <div className={cn(
      'flex items-center justify-between gap-1',
      'border-t border-border-soft',
      'px-2 py-1 -mx-2 -mb-2',  // 让 ActionBar 占满卡片底部
      className,
    )}>
      <div className="flex items-center gap-1">
        <IconButton
          label={liked ? t('Liked') : t('Like')}
          active={liked}
          onClick={onLike}
          aria-pressed={liked}
          className={cn(liked && 'text-red [&_svg]:fill-current')}
        >
          <Heart size={18} strokeWidth={1.5} />
        </IconButton>

        <IconButton
          label={favorited ? t('Favorited') : t('Favorite')}
          active={favorited}
          onClick={onFavorite}
          aria-pressed={favorited}
          className={cn(favorited && 'text-teal [&_svg]:fill-current')}
        >
          <Bookmark size={18} strokeWidth={1.5} />
        </IconButton>

        <IconButton
          label={t('Share')}
          onClick={onShare}
        >
          <Share2 size={18} strokeWidth={1.5} />
        </IconButton>
      </div>

      {showFollow && (
        <button
          type="button"
          onClick={onFollow}
          aria-pressed={following}
          className={cn(
            'inline-flex items-center gap-1 h-10 px-3 text-button',
            'rounded-control',
            'transition-colors duration-fast ease-standard',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber',
            following
              ? 'text-teal'
              : 'text-meta hover:text-teal',
          )}
        >
          {following
            ? <><Check size={16} strokeWidth={1.5} />{t('✓ Following')}</>
            : <><Plus size={16} strokeWidth={1.5} />{t('+ Follow')}</>}
        </button>
      )}
    </div>
  )
}
