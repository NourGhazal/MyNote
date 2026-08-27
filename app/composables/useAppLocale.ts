import type { LocaleCode } from '~/i18n/types'
import { localeDirection, persistLocale } from '~/utils/locale'

export function isLocaleCode(value: string): value is LocaleCode {
  return value === 'ar' || value === 'en'
}

export function useAppLocale() {
  const { locale, setLocale } = useI18n()
  const localeCookie = useCookie<LocaleCode>('mirsal_locale', {
    default: () => 'ar',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax'
  })
  const activeLocale = computed<LocaleCode>(() => isLocaleCode(locale.value) ? locale.value : 'ar')
  const direction = computed(() => localeDirection(activeLocale.value))

  async function changeLocale(nextLocale: LocaleCode): Promise<void> {
    persistLocale(localeCookie, nextLocale)
    await setLocale(nextLocale)
  }

  return {
    locale: readonly(activeLocale),
    direction: readonly(direction),
    changeLocale
  }
}
