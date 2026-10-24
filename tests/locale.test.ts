import { afterEach, describe, expect, it, vi } from 'vitest'
import type { LocaleCode } from '~/i18n/types'
import { ar } from '../i18n/locales/ar'
import { en } from '../i18n/locales/en'
import { formatLocalizedDate } from '~/composables/useLocalizedDate'
import { localeHtmlAttributes, persistLocale, readStoredLocale } from '~/utils/locale'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

function keys(value: object, prefix = ''): string[] {
  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key
    return typeof child === 'object' && child !== null ? keys(child, path) : [path]
  }).sort()
}

describe('internationalization', () => {
  it('keeps Arabic and English translation keys identical', () => {
    expect(keys(ar)).toEqual(keys(en))
  })

  it('provides correct root language and direction attributes', () => {
    expect(localeHtmlAttributes('ar')).toEqual({ lang: 'ar', dir: 'rtl' })
    expect(localeHtmlAttributes('en')).toEqual({ lang: 'en', dir: 'ltr' })
  })

  it('persists a selected locale for later refreshes', () => {
    const cookie: { value: LocaleCode } = { value: 'ar' }
    persistLocale(cookie, 'en')
    expect(cookie.value).toBe('en')
    expect(localStorage.getItem('mirsal_locale')).toBe('en')
    expect(readStoredLocale()).toBe('en')
  })

  it('ignores missing or unsupported stored locales', () => {
    expect(readStoredLocale()).toBeNull()
    localStorage.setItem('mirsal_locale', 'fr')
    expect(readStoredLocale()).toBeNull()
  })

  it('keeps cookie persistence working when browser storage is unavailable', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('Storage blocked')
    })
    const cookie: { value: LocaleCode } = { value: 'ar' }
    expect(readStoredLocale()).toBeNull()
    expect(() => persistLocale(cookie, 'en')).not.toThrow()
    expect(cookie.value).toBe('en')
  })

  it('formats dates with the active locale in the requested timezone', () => {
    const date = new Date('2026-08-26T18:30:00.000Z')
    const arabic = formatLocalizedDate(date, 'ar', 'UTC')
    const english = formatLocalizedDate(date, 'en', 'UTC')

    expect(arabic).toBe(new Intl.DateTimeFormat('ar', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(date))
    expect(english).toBe(new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(date))
    expect(arabic).not.toBe(english)
  })
})
