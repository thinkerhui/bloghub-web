import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// 字体 self-host
// Inter 走 variable font（一个文件覆盖 100-900 字重，按 font-weight 调用）
// Cormorant 是静态衬线，按字重分别 import
// 中文：暂时用系统衬线（Songti SC / SimSun）兜底，避免 19MB 字体 bundle
// 后续 Phase 1 引入 cn-font-split 做中文子集化
import '@fontsource-variable/inter/index.css'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/cormorant-garamond/700.css'

import { App } from './App'
import { I18nProvider } from './providers/I18nProvider'
import { ThemeProvider } from './providers/ThemeProvider'
import { ErrorBoundary } from './components/system/ErrorBoundary'
import { ToastViewport } from './components/system/Toast'
import './i18n'
import './design/index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: (failureCount, error) => {
        // 网络错重试 3 次，业务错 0 次
        if (error instanceof Error && error.message.startsWith('4')) return false
        return failureCount < 3
      },
      refetchOnWindowFocus: false,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <I18nProvider>
          <QueryClientProvider client={queryClient}>
            <BrowserRouter>
              <App />
              <ToastViewport />
            </BrowserRouter>
          </QueryClientProvider>
        </I18nProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>,
)
