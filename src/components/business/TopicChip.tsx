import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

export interface TopicChipProps {
  slug: string
  name: string
  className?: string
}

/**
 * TopicChip — 文字 + 下划线（不带胶囊背景）
 * 按设计指南 §4.3：分类标签以"文字 + 下划线"形式呈现，不设胶囊背景
 */
export function TopicChip({ slug, name, className }: TopicChipProps) {
  return (
    <Link
      to={`/explore/topic/${slug}`}
      className={cn(
        'inline-block text-body text-amber',
        'border-b border-amber/40',
        'hover:border-amber hover:no-underline',
        'transition-colors duration-fast ease-standard',
        className,
      )}
      style={{ textDecoration: 'none' }}
    >
      {name}
    </Link>
  )
}
