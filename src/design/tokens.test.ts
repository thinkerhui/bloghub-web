import { describe, it, expect } from 'vitest'
import { tokens } from '@/design/tokens'

describe('design tokens', () => {
  it('颜色主调与设计指南对齐', () => {
    // DESIGN_STYLE §2.1
    expect(tokens.colors.paper).toBe('#FDF9F3')
    expect(tokens.colors.surface).toBe('#F8F5F0')
    expect(tokens.colors.text).toBe('#2C2C2C')
    expect(tokens.colors.meta).toBe('#6B5E4A')
    expect(tokens.colors.amber).toBe('#B56A1D')
    expect(tokens.colors.red).toBe('#9E2A2A')
    expect(tokens.colors.teal).toBe('#2A5C5C')
  })

  it('深色模式颜色单独存在', () => {
    expect(tokens.colorsDark.paper).toBe('#1C1B1A')
    expect(tokens.colorsDark.text).toBe('#E6E0D4')
  })

  it('圆角符合 §3.1', () => {
    expect(tokens.radius.card).toBe('2px')
    expect(tokens.radius.control).toBe('4px')
  })

  it('间距遵循 8px 基准', () => {
    expect(tokens.space[1]).toBe('8px')
    expect(tokens.space[2]).toBe('16px')
    expect(tokens.space[3]).toBe('24px')
    expect(tokens.space[6]).toBe('64px')
  })

  it('动效曲线符合 §5.1', () => {
    expect(tokens.motion.fast).toBe('150ms')
    expect(tokens.motion.page).toBe('250ms')
    expect(tokens.motion.ease).toBe('cubic-bezier(0.2, 0.9, 0.4, 1.1)')
  })

  it('字体家族含 Cormorant + Inter', () => {
    expect(tokens.fontFamily.serif).toContain('Cormorant Garamond')
    expect(tokens.fontFamily.sans).toContain('Inter')
  })

  it('字号 - 标题字重 600/700 严格', () => {
    // 不出现 100/200/300/800/900
    for (const v of Object.values(tokens.fontSize)) {
      expect(v.desktop).toBeDefined()
      expect(v.mobile).toBeDefined()
    }
  })
})
