import { describe, it, expect } from 'vitest'
import { cn } from '@/lib/cn'

describe('cn', () => {
  it('合并 className', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  it('条件 class（falsy 过滤）', () => {
    expect(cn('foo', false && 'bar', null, undefined, 'baz')).toBe('foo baz')
  })

  it('冲突的 tailwind class 后者覆盖前者', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
  })

  it('支持对象与数组', () => {
    expect(cn(['a', 'b'], { c: true, d: false })).toBe('a b c')
  })
})
