import type { LocaleCode } from '~/i18n/types'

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
}
