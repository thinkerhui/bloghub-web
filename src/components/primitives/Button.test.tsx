import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@/components/primitives/Button'

describe('Button', () => {
  it('渲染 children', () => {
    render(<Button>点击</Button>)
    expect(screen.getByRole('button', { name: '点击' })).toBeInTheDocument()
  })

  it('点击触发 onClick', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Go</Button>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('disabled 阻止点击', async () => {
    const onClick = vi.fn()
    render(<Button disabled onClick={onClick}>x</Button>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('loading 时不触发 onClick', async () => {
    const onClick = vi.fn()
    render(<Button loading onClick={onClick}>x</Button>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('primary variant 应用 amber 颜色', () => {
    render(<Button variant="primary">primary</Button>)
    const btn = screen.getByRole('button')
    expect(btn.className).toMatch(/bg-amber/)
  })

  it('text variant 无边框', () => {
    render(<Button variant="text">text</Button>)
    const btn = screen.getByRole('button')
    expect(btn.className).not.toMatch(/border-amber/)
  })

  it('asChild 时渲染为子元素', () => {
    render(
      <Button asChild>
        <a href="/x">link</a>
      </Button>,
    )
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/x')
  })
})
