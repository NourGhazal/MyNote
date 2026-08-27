import { isLocaleCode } from '~/composables/useAppLocale'

export default defineNuxtPlugin(async (nuxtApp) => {
  const localeCookie = useCookie<string>('mirsal_locale', {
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
})
