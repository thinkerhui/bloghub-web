import { Link, useNavigate } from 'react-router-dom'
import { Clock, Bookmark, UserPlus, Settings, MessageSquare, LogIn, LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Avatar } from '@/components/primitives/Avatar'
import { Divider } from '@/components/primitives/Divider'
import { BrandMark } from '@/components/brand/BrandMark'
import { useAuthStore } from '@/stores/auth'
import { api, ApiError } from '@/lib/api'
import { toast } from '@/components/system/Toast'
import { mockHelpers } from '@/lib/hooks'

export function MePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const clearAuth = useAuthStore((s) => s.clear)

  // 已登录：拉真 stats
  const { data: stats } = useQuery({
    queryKey: ['me', 'stats'],
    queryFn: () => api.myStats(),
    enabled: !!user,
    retry: false,
  })

  // 未登录：临时演示用 mock
  const demoStats = { following_count: 0, favorites_count: 0, read_count: 0 }

  async function handleLogout() {
    try {
      await api.logout()
    } catch {
      /* 即使后端 401 也要清前端 */
    }
    clearAuth()
    toast.info('已退出登录')
    navigate('/')
  }

  if (user) {
    return (
      <div className="max-w-prose mx-auto space-y-5">
        <div className="flex items-center gap-3 p-3 border border-border-soft rounded-card">
          <Avatar size="lg" fallback={user.email.slice(0, 1).toUpperCase()} />
          <div className="flex-1 min-w-0">
            <div className="text-h2 font-serif text-text truncate">{user.email}</div>
            <div className="text-meta text-meta">
              {user.theme} · {user.locale}
            </div>
          </div>
          <div className="flex gap-4 text-center text-meta">
            <Stat label={t('Following')} value={String(stats?.following_count ?? 0)} />
            <Stat label={t('Favorites')} value={String(stats?.favorites_count ?? 0)} />
            <Stat label={t('Read')} value={String(stats?.read_count ?? 0)} />
          </div>
        </div>

        <nav className="border-y border-border-soft divide-y divide-border-soft">
          <MeItem to="/me/history" icon={Clock} label={t('History')} />
          <MeItem to="/me/favorites" icon={Bookmark} label={t('Favorites')} />
          <MeItem to="/me/following" icon={UserPlus} label={t('Following')} />
          <MeItem to="/me/feedback" icon={MessageSquare} label={t('Feedback')} />
          <MeItem to="/me/settings" icon={Settings} label={t('Settings')} />
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 w-full h-14 px-2 text-body text-meta hover:bg-hover transition-colors duration-fast"
        >
          <LogOut size={18} strokeWidth={1.5} />
          <span className="flex-1 text-left">{t('Log out')}</span>
        </button>

        <Divider />
        <div className="text-center text-meta text-meta py-3">
          BLOGHUB · 博客汇 v0.1.0
        </div>
      </div>
    )
  }

  // 未登录态
  return (
    <div className="max-w-prose mx-auto space-y-5">
      <div className="flex items-center gap-3 p-3 border border-border-soft rounded-card">
        <BrandMark size={48} />
        <div className="flex-1 min-w-0">
          <div className="text-h2 font-serif text-text">BLOGHUB</div>
          <p className="text-meta text-meta">登录以记录浏览、收藏、关注</p>
        </div>
        <Link
          to="/login"
          className="inline-flex items-center gap-1 h-10 px-3 text-button text-amber hover:underline"
          style={{ textDecoration: 'none' }}
        >
          <LogIn size={16} strokeWidth={1.5} />
          {t('Log in')}
        </Link>
      </div>

      <nav className="border-y border-border-soft divide-y divide-border-soft">
        <MeItem to="/me/history" icon={Clock} label={t('History')} disabled />
        <MeItem to="/me/favorites" icon={Bookmark} label={t('Favorites')} disabled />
        <MeItem to="/me/following" icon={UserPlus} label={t('Following')} disabled />
        <MeItem to="/me/feedback" icon={MessageSquare} label={t('Feedback')} />
        <MeItem to="/me/settings" icon={Settings} label={t('Settings')} />
      </nav>

      <Divider />
      <div className="text-center text-meta text-meta py-3">
        BLOGHUB · 博客汇 v0.1.0
      </div>
    </div>
  )

  // suppress unused warning — fallback path
  void demoStats
  void mockHelpers
  void ApiError
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-h2 text-text font-serif tabular-nums">{value}</span>
      <span className="text-meta text-meta">{label}</span>
    </div>
  )
}

function MeItem({
  to, icon: Icon, label, disabled,
}: { to: string; icon: typeof Clock; label: string; disabled?: boolean }) {
  if (disabled) {
    return (
      <div className="flex items-center gap-3 h-14 px-2 text-body text-meta opacity-60">
        <Icon size={18} strokeWidth={1.5} className="text-meta" />
        <span className="flex-1">{label}</span>
        <span className="text-meta text-meta">登录后可用</span>
      </div>
    )
  }
  return (
    <Link
      to={to}
      className="flex items-center gap-3 h-14 px-2 text-body text-text hover:bg-hover transition-colors duration-fast"
      style={{ textDecoration: 'none' }}
    >
      <Icon size={18} strokeWidth={1.5} className="text-meta" />
      <span className="flex-1">{label}</span>
      <span className="text-meta text-meta">›</span>
    </Link>
  )
}
