import { NavLink } from 'react-router-dom'
import { Home, Compass, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'

interface TabItem {
  to: string
  labelKey: 'Home' | 'Explore' | 'Me'
  Icon: typeof Home
}

const tabs: TabItem[] = [
  { to: '/', labelKey: 'Home', Icon: Home },
  { to: '/explore', labelKey: 'Explore', Icon: Compass },
  { to: '/me', labelKey: 'Me', Icon: User },
]

/**
 * BottomTabBar — 手机底部 Tab 栏（< 768px）
 * 按设计指南 §5.3：
 *   - 点击后图标从线性变填充，文字从 meta 变 text
 *   - 无滑动指示条
 *   - 44×44 最小可点击
 */
export function BottomTabBar() {
  const { t } = useTranslation()
  return (
    <nav
      aria-label="primary"
      className={cn(
        'tablet:hidden',
        'fixed bottom-0 inset-x-0 z-40',
        'bg-paper border-t border-border-soft',
        'pb-[env(safe-area-inset-bottom)]',
      )}
    >
      <ul className="flex items-stretch justify-around">
        {tabs.map(({ to, labelKey, Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) => cn(
                'flex flex-col items-center justify-center gap-1',
                'min-h-[56px] py-2',
                'transition-colors duration-fast ease-standard',
                isActive ? 'text-text' : 'text-meta hover:text-text',
              )}
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={20}
                    strokeWidth={1.5}
                    className={isActive ? 'fill-current' : ''}
                  />
                  <span className="text-meta">{t(labelKey)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
