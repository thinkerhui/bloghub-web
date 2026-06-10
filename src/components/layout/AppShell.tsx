import { Outlet } from 'react-router-dom'
import { TopBar } from './TopBar'
import { BottomTabBar } from './BottomTabBar'
import { InstallPrompt } from '@/components/pwa/InstallPrompt'
import { cn } from '@/lib/cn'

/**
 * AppShell — 响应式外壳
 * - 手机 (< 768px): 单列 + 底部 Tab 栏
 * - 桌面 (≥ 1024px): 顶栏 + 主内容区（最大 1400px 居中）
 * - 平板 (768-1023): 单列 + 底部 Tab 栏（无顶栏，无边栏）
 *
 * 页面切换：整个面板淡入淡出 250ms
 */
export function AppShell() {
  return (
    <div className="min-h-screen bg-paper text-text">
      <TopBar />

      <main
        className={cn(
          'mx-auto w-full max-w-container',
          'px-2 tablet:px-3 desktop:px-5',
          'pb-16 tablet:pb-12 desktop:pb-12',  // 给手机底部 Tab 留空间
          'pt-3 desktop:pt-5',
        )}
      >
        <div
          key={location.pathname}
          className="animate-fade-in"
        >
          <Outlet />
        </div>
      </main>

      <BottomTabBar />
      <InstallPrompt />
    </div>
  )
}
