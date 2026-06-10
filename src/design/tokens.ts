/**
 * BLOGHUB Design Tokens
 * 单一事实来源 (Single Source of Truth)
 * 与 docs/DESIGN_STYLE.md 严格对齐
 *
 * 任何颜色 / 间距 / 字号 / 圆角 / 动效的修改：
 *   1. 先改本文件
 *   2. 同步更新 docs/DESIGN_STYLE.md
 *   3. 组件代码中通过 tailwind class 或 CSS 变量引用，**不硬编码**
 */

export const colors = {
  paper: '#FDF9F3',
  surface: '#F8F5F0',
  hover: '#FEFAF5',
  text: '#2C2C2C',
  meta: '#6B5E4A',
  amber: '#B56A1D',
  red: '#9E2A2A',
  teal: '#2A5C5C',
  borderSoft: '#EAE4DA',
  borderStrong: '#DCD3C6',
} as const

export const colorsDark = {
  paper: '#1C1B1A',
  surface: '#252320',
  hover: '#2C2925',
  text: '#E6E0D4',
  meta: '#9B8E7A',
  amber: '#D4843B', // +8% lightness
  red: '#C24545',
  teal: '#4A8C8C',
  borderSoft: '#3A352F',
  borderStrong: '#544C42',
} as const

export const radius = {
  card: '2px',
  control: '4px',
} as const

export const space = {
  1: '8px',
  2: '16px',
  3: '24px',
  4: '32px',
  5: '48px',
  6: '64px',
} as const

export const motion = {
  ease: 'cubic-bezier(0.2, 0.9, 0.4, 1.1)',
  fast: '150ms',
  page: '250ms',
} as const

export const fontFamily = {
  // 衬线（英文用 Cormorant，中文用系统兜底；Phase 1 再引入 Noto Serif SC 子集化）
  serif: '"Cormorant Garamond", "Songti SC", "STSong", "SimSun", Georgia, serif',
  sans: '"Inter Variable", "Inter", system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif',
  mono: '"JetBrains Mono", "Fira Code", Menlo, monospace',
} as const

export const fontSize = {
  h1: { desktop: '32px', mobile: '28px' },
  h2: { desktop: '20px', mobile: '18px' },
  body: { desktop: '15px', mobile: '14px' },
  meta: { desktop: '13px', mobile: '12px' },
  button: { desktop: '14px', mobile: '13px' },
} as const

export const breakpoint = {
  mobile: 768,
  tablet: 1024,
  desktop: 1400,
} as const

export type DesignTokens = {
  colors: typeof colors
  colorsDark: typeof colorsDark
  radius: typeof radius
  space: typeof space
  motion: typeof motion
  fontFamily: typeof fontFamily
  fontSize: typeof fontSize
  breakpoint: typeof breakpoint
}

export const tokens: DesignTokens = {
  colors,
  colorsDark,
  radius,
  space,
  motion,
  fontFamily,
  fontSize,
  breakpoint,
}
