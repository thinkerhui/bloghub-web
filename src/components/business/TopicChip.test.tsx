import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { TopicChip } from '@/components/business/TopicChip'

const renderWithRouter = (ui: React.ReactNode) =>
  render(<MemoryRouter>{ui}</MemoryRouter>)

describe('TopicChip', () => {
  it('渲染 name 作为文本', () => {
    renderWithRouter(<TopicChip slug="rust" name="Rust" />)
    expect(screen.getByText('Rust')).toBeInTheDocument()
  })

  it('链接到 /explore/topic/:slug', () => {
    renderWithRouter(<TopicChip slug="rust" name="Rust" />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/explore/topic/rust')
  })

  it('应用 amber 文字色（点缀色）', () => {
    renderWithRouter(<TopicChip slug="rust" name="Rust" />)
    expect(screen.getByRole('link').className).toMatch(/text-amber/)
  })
})
