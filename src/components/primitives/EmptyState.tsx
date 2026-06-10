import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface EmptyStateProps {
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  icon?: ReactNode
  className?: string
}

/**
 * EmptyState — 极简文字 + 重试按钮（无插画）
 * 按设计指南 §4.6
 */
export function EmptyState({ title, description, action, icon, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 py-5 text-center', className)}>
      {icon && <div className="text-meta mb-1">{icon}</div>}
      {title && <div className="text-h2 text-text">{title}</div>}
      {description && <div className="text-meta text-meta max-w-prose">{description}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
