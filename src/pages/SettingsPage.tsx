import { useState } from 'react'
import { Settings as SettingsIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useThemeStore, type ThemeMode } from '@/stores/theme'
import { useLocaleStore } from '@/stores/locale'
import { SUPPORTED_LOCALES, type Locale } from '@/i18n'

const themeOptions: { value: ThemeMode; labelKey: 'Follow system' | 'Light' | 'Dark' }[] = [
  { value: 'auto', labelKey: 'Follow system' },
  { value: 'light', labelKey: 'Light' },
  { value: 'dark', labelKey: 'Dark' },
]

const localeLabels: Record<Locale, string> = {
  'zh-CN': '简体中文',
  'en-US': 'English',
}

export function SettingsPage() {
  const { t } = useTranslation()
  const theme = useThemeStore((s) => s.mode)
  const setTheme = useThemeStore((s) => s.setMode)
  const locale = useLocaleStore((s) => s.locale)
  const setLocale = useLocaleStore((s) => s.setLocale)
  const [notif, setNotif] = useState(true)

  return (
    <div className="max-w-prose mx-auto space-y-5">
      <header className="flex items-center gap-2">
        <SettingsIcon size={20} strokeWidth={1.5} className="text-meta" />
        <h1 className="font-serif text-h1 text-text">{t('Settings')}</h1>
      </header>

      <section>
        <h2 className="text-meta text-meta uppercase tracking-wider mb-2">
          {t('Theme')}
        </h2>
        <div className="flex gap-1 p-1 bg-surface rounded-control w-fit">
          {themeOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTheme(opt.value)}
              className={
                'h-8 px-4 text-button rounded-control transition-colors duration-fast ease-standard ' +
                (theme === opt.value
                  ? 'bg-paper text-text shadow-sm'
                  : 'text-meta hover:text-text')
              }
            >
              {t(opt.labelKey)}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-meta text-meta uppercase tracking-wider mb-2">
          {t('Language')}
        </h2>
        <div className="flex flex-wrap gap-1">
          {SUPPORTED_LOCALES.map((lc) => (
            <button
              key={lc}
              type="button"
              onClick={() => setLocale(lc)}
              className={
                'h-9 px-4 text-body rounded-control border transition-colors duration-fast ease-standard ' +
                (locale === lc
                  ? 'border-amber text-amber'
                  : 'border-border-soft text-meta hover:border-border-strong hover:text-text')
              }
            >
              {localeLabels[lc]}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-meta text-meta uppercase tracking-wider mb-2">
          {t('Notifications')}
        </h2>
        <label className="flex items-center gap-3 h-12 px-3 border border-border-soft rounded-card cursor-pointer">
          <input
            type="checkbox"
            checked={notif}
            onChange={(e) => setNotif(e.target.checked)}
            className="accent-amber"
          />
          <span className="text-body text-text">关注的博客有新文章时通知我</span>
        </label>
        <p className="text-meta text-meta mt-1 pl-1">
          推送功能将在 Phase 4 启用。
        </p>
      </section>

      <hr className="border-border-soft" />

      <p className="text-center text-meta text-meta">
        BLOGHUB · 博客汇 v0.1.0
      </p>
    </div>
  )
}
