import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import i18n, { DEFAULT_LOCALE, type Locale, SUPPORTED_LOCALES } from '@/i18n'
import { api } from '@/lib/api'
import { useAuthStore } from './auth'

interface LocaleState {
  locale: Locale
  setLocale: (locale: Locale) => void
}

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: DEFAULT_LOCALE,
      setLocale: (locale) => {
        if (!SUPPORTED_LOCALES.includes(locale)) return
        void i18n.changeLanguage(locale)
        document.documentElement.setAttribute('lang', locale)
        set({ locale })
        if (useAuthStore.getState().user) {
          api.updatePrefs({ locale }).catch(() => {
            // best-effort
          })
        }
      },
    }),
    {
      name: 'bloghub.locale',
      onRehydrateStorage: () => (state) => {
        if (state) {
          void i18n.changeLanguage(state.locale)
          document.documentElement.setAttribute('lang', state.locale)
        }
      },
    },
  ),
)
