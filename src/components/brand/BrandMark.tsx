import { cn } from '@/lib/cn'

export interface BrandMarkProps {
  size?: number
  className?: string
}

/**
 * BrandMark — 蜜蜂图品牌 Mark
 * 按 DESIGN_STYLE §8.1：
 *   - 仅在 splash / about / 头像兜底 / PWA 图标 / 404 装饰 处使用
 *   - UI 操作栏 / Tab / 按钮 / 列表项图标 一律用 Lucide 线性图标
 *   - 最小展示尺寸：导航栏 ≥ 24px，splash ≥ 128px，PWA ≥ 64px
 */
export function BrandMark({ size = 32, className }: BrandMarkProps) {
  return (
    <img
      src="/icons/logo-512.png"
      alt="BLOGHUB"
      width={size}
      height={size}
      className={cn('inline-block', className)}
      draggable={false}
    />
  )
}
