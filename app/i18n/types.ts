export type LocaleCode = 'ar' | 'en'

export type LocaleMessageShape<T> = {
  [K in keyof T]: T[K] extends string ? string : LocaleMessageShape<T[K]>
}
