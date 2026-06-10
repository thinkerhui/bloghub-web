import { cn } from '@/lib/cn'

export interface SkeletonProps {
  className?: string
}

/**
 * Skeleton — 与内容形状一致，无脉冲动画
 * 按设计指南 §8：极慢脉冲 1.5s 周期 OR 无脉冲
 */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn(
        'bg-surface',
        'animate-pulse-slow',
        className,
      )}
    />
  )
}
