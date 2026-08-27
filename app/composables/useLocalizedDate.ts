import type { LocaleCode } from '~/i18n/types'
import { dateLocale } from '~/utils/locale'

export function formatLocalizedDate(date: Date, locale: LocaleCode, timeZone?: string): string {
  return new Intl.DateTimeFormat(dateLocale(locale), {
    dateStyle: 'medium',
    timeStyle: 'short',
    ...(timeZone ? { timeZone } : {})
  }).format(date)
}

export function useLocalizedDate() {
  const { locale } = useAppLocale()

  return {
    formatDate: (date: Date) => formatLocalizedDate(date, locale.value)
  }
}
