import { cn } from '@/lib/cn'

export interface AvatarProps {
  src?: string
  alt?: string
  fallback?: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  shape?: 'circle' | 'square'
  className?: string
}

const sizeClass = {
  xs: 'h-6 w-6 text-meta',
  sm: 'h-8 w-8 text-meta',
  md: 'h-10 w-10 text-body',
  lg: 'h-14 w-14 text-h2',
}

/**
 * Avatar — 圆形或方形（直角），无外圈
 * 按设计指南 §3.1：圆形或无特殊圆角
 */
export function Avatar({ src, alt, fallback, size = 'md', shape = 'circle', className }: AvatarProps) {
  const radius = shape === 'circle' ? 'rounded-full' : 'rounded-card'
  const initials = (fallback ?? alt ?? '?').trim().slice(0, 1).toUpperCase()

  if (src) {
    return (
      <img
        src={src}
        alt={alt ?? ''}
        className={cn('object-cover bg-surface', sizeClass[size], radius, className)}
      />
    )
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        'inline-flex items-center justify-center',
        'bg-surface text-meta font-medium select-none',
        sizeClass[size],
        radius,
        className,
      )}
    >
      {initials}
    </div>
  )
}
