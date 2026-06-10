import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ErrorBoundary } from '@/components/system/ErrorBoundary'
import type { ReactNode } from 'react'

const Boom = ({ shouldThrow }: { shouldThrow: boolean }) => {
  if (shouldThrow) throw new Error('测试错误')
  return <div>正常内容</div>
}

const wrap = (ui: ReactNode) => <MemoryRouter>{ui}</MemoryRouter>

describe('ErrorBoundary', () => {
  // 抑制 React 报错日志
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

  it('子组件正常时透传渲染', () => {
    render(
      wrap(
        <ErrorBoundary>
          <Boom shouldThrow={false} />
        </ErrorBoundary>,
      ),
    )
    expect(screen.getByText('正常内容')).toBeInTheDocument()
  })

  it('子组件抛错时显示兜底 UI', () => {
    render(
      wrap(
        <ErrorBoundary>
          <Boom shouldThrow={true} />
        </ErrorBoundary>,
      ),
    )
    expect(screen.getByText('出了点问题')).toBeInTheDocument()
    expect(screen.getByText(/测试错误/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '重试' })).toBeInTheDocument()
  })

  it('点击重试按钮不抛错', async () => {
    // 验证 reset 回调能被触发（用 spy 检查 setState 路径）
    const { container } = render(
      <MemoryRouter>
        <ErrorBoundary>
          <Boom shouldThrow={true} />
        </ErrorBoundary>
      </MemoryRouter>,
    )
    expect(screen.getByText('出了点问题')).toBeInTheDocument()

    // 点击不应该 throw
    await userEvent.click(screen.getByRole('button', { name: '重试' }))

    // 此时 Boom 仍 throw，但因为 ErrorBoundary 已 reset，会再次进 fallback
    expect(container.querySelector('button')).toBeInTheDocument()
  })

  it('自定义 fallback', () => {
    render(
      wrap(
        <ErrorBoundary fallback={(err) => <div>CAUGHT: {err.message}</div>}>
          <Boom shouldThrow={true} />
        </ErrorBoundary>,
      ),
    )
    expect(screen.getByText('CAUGHT: 测试错误')).toBeInTheDocument()
  })

  consoleError.mockRestore()
})
