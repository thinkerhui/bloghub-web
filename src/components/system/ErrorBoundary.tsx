import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'

interface Props {
  children: ReactNode
  fallback?: (error: Error, reset: () => void) => ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

/**
 * ErrorBoundary — 顶层 + 关键 section 包一层
 * 抓渲染期错误，阻止整个 App 崩
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error('[ErrorBoundary]', error, info)
  }

  reset = () => this.setState({ hasError: false, error: null })

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) return this.props.fallback(this.state.error, this.reset)
      return <DefaultErrorFallback error={this.state.error} reset={this.reset} />
    }
    return this.props.children
  }
}

function DefaultErrorFallback({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center p-5 text-center">
      <AlertTriangle size={48} strokeWidth={1.5} className="text-meta mb-3" />
      <h2 className="font-serif text-h1 text-text mb-2">出了点问题</h2>
      <p className="text-meta text-meta max-w-prose mb-4">
        {error.message || '未知错误'}
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="h-10 px-4 text-button rounded-control border border-border-soft text-text hover:bg-hover transition-colors duration-fast"
        >
          重试
        </button>
        <Link to="/" className="text-amber hover:underline text-button">回到首页</Link>
      </div>
    </div>
  )
}
