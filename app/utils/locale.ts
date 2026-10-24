import type { LocaleCode } from '~/i18n/types'

export function isLocaleCode(value: string): value is LocaleCode {
  return value === 'ar' || value === 'en'
}

export function readStoredLocale(): LocaleCode | null {
  try {
    const value = window.localStorage.getItem('mirsal_locale')
    return value && isLocaleCode(value) ? value : null
  } catch {
    return null
  }
}

export function localeDirection(locale: LocaleCode): 'rtl' | 'ltr' {
  return locale === 'ar' ? 'rtl' : 'ltr'
}

export function dateLocale(locale: LocaleCode): string {
  return locale === 'ar' ? 'ar' : 'en'
}

export function localeHtmlAttributes(locale: LocaleCode): { lang: LocaleCode, dir: 'rtl' | 'ltr' } {
  return { lang: locale, dir: localeDirection(locale) }
}

export function persistLocale(cookie: { value: LocaleCode }, locale: LocaleCode): void {
  cookie.value = locale
  try {
    window.localStorage.setItem('mirsal_locale', locale)
  } catch {
    // The cookie remains available when browser storage is blocked or unavailable.
  }
}
