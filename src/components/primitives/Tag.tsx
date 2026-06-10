import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  /** 是否可点击（链接/按钮风格） */
  interactive?: boolean
}

/**
 * Tag — 文字 + 下划线（不带胶囊背景）
 * 按设计指南 §4.3：分类标签以"文字 + 下划线"形式呈现，不设胶囊背景
 */
export function Tag({ className, interactive, children, ...props }: TagProps) {
  return (
    <span
      className={cn(
        'inline-block text-meta text-amber',
        interactive && 'cursor-pointer hover:underline',
        className,
      )}
      {...props}
    >
      {children}
      {interactive && <span className="ml-1" aria-hidden>·</span>}
    </span>
  )
}
