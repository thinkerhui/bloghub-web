import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Heart } from 'lucide-react'
import { IconButton } from '@/components/primitives/IconButton'

describe('IconButton', () => {
  it('渲染 label 作为 aria-label 和 title', () => {
    render(<IconButton label="点赞"><Heart /></IconButton>)
    const btn = screen.getByRole('button', { name: '点赞' })
    expect(btn).toHaveAttribute('title', '点赞')
  })

  it('active 状态应用 accent 色', () => {
    render(<IconButton label="x" active><Heart /></IconButton>)
    const btn = screen.getByRole('button')
    expect(btn.className).toMatch(/text-amber/)
  })

  it('点击触发 onClick', async () => {
    const onClick = vi.fn()
    render(<IconButton label="x" onClick={onClick}><Heart /></IconButton>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('disabled 阻止点击', async () => {
    const onClick = vi.fn()
    render(<IconButton label="x" disabled onClick={onClick}><Heart /></IconButton>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })
})
