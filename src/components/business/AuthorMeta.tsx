import { cn } from '@/lib/cn'

export interface AuthorMetaProps {
  author: string | null
  publishedAt: string | null
  readTimeMin: number | null
  className?: string
  variant?: 'inline' | 'stacked'
}

function formatDate(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

export function AuthorMeta({ author, publishedAt, readTimeMin, className, variant = 'inline' }: AuthorMetaProps) {
  const dateStr = formatDate(publishedAt)
  const readStr = readTimeMin ? `${readTimeMin} 分钟` : ''

  if (variant === 'stacked') {
    return (
      <div className={cn('flex flex-col text-meta text-meta', className)}>
        {author && <span>{author}</span>}
        {(dateStr || readStr) && (
          <span>
            {dateStr}
            {dateStr && readStr && ' · '}
            {readStr}
          </span>
        )}
      </div>
    )
  }

  return (
    <div className={cn('flex items-center gap-2 text-meta text-meta flex-wrap', className)}>
      {author && <span className="text-text">{author}</span>}
      {dateStr && <span>· {dateStr}</span>}
      {readStr && <span>· {readStr}</span>}
    </div>
  )
}
