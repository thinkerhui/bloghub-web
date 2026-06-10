import { Link, NavLink } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { BrandMark } from '@/components/brand/BrandMark'
import { IconButton } from '@/components/primitives/IconButton'
import { Avatar } from '@/components/primitives/Avatar'
import { cn } from '@/lib/cn'

/**
 * TopBar — 桌面顶栏（≥ 1024px 显示，手机隐藏）
 * 左：LOGO（衬线字标 + 蜜蜂图）
 * 中：主导航（首页 / 探索）
 * 右：搜索图标 + 头像菜单
 */
export function TopBar() {
  const { t } = useTranslation()
  return (
    <header
      className={cn(
        'hidden desktop:flex items-center justify-between',
        'h-14 px-5',
        'bg-paper border-b border-border-soft',
        'sticky top-0 z-30',
      )}
    >
      <Link to="/" className="flex items-center gap-2" style={{ textDecoration: 'none' }}>
        <BrandMark size={28} />
        <span className="font-serif text-h2 text-text tracking-tight">BLOGHUB</span>
      </Link>

      <nav className="flex items-center gap-1">
        <NavItem to="/" end>{t('Home')}</NavItem>
        <NavItem to="/explore">{t('Explore')}</NavItem>
      </nav>

      <div className="flex items-center gap-1">
        <IconButton label={t('Search')} size="sm">
          <Search size={18} strokeWidth={1.5} />
        </IconButton>
        <Link to="/me" className="ml-1">
          <Avatar size="sm" fallback="我" />
        </Link>
      </div>
    </header>
  )
}

function NavItem({ to, end, children }: { to: string; end?: boolean; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => cn(
        'px-3 h-10 inline-flex items-center text-body',
        'rounded-control',
        'transition-colors duration-fast ease-standard',
        isActive
          ? 'text-text'
          : 'text-meta hover:text-text hover:bg-hover',
      )}
    >
      {children}
    </NavLink>
  )
}
