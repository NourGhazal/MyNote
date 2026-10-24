import type { LocaleCode } from '~/i18n/types'
import { isLocaleCode, persistLocale, readStoredLocale } from '~/utils/locale'

export default defineNuxtPlugin(async (nuxtApp) => {
  const localeCookie = useCookie<LocaleCode>('mirsal_locale', {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax'
  })
  const targetLocale = localeCookie.value && isLocaleCode(localeCookie.value)
    ? localeCookie.value
    : 'ar'

  if (localeCookie.value !== targetLocale) localeCookie.value = targetLocale
  if (nuxtApp.$i18n.locale.value !== targetLocale) {
    await nuxtApp.$i18n.setLocale(targetLocale)
  }

  if (import.meta.client) {
    // Restore browser storage after hydration so the initial markup matches SSR.
    nuxtApp.hook('app:mounted', async () => {
      const storedLocale = readStoredLocale() ?? targetLocale
      persistLocale(localeCookie, storedLocale)
      if (nuxtApp.$i18n.locale.value !== storedLocale) {
        await nuxtApp.$i18n.setLocale(storedLocale)
      }
    })
  }
})
