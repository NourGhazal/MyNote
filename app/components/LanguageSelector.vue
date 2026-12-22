<template>
  <label class="language-selector">
    <span class="sr-only">{{ t('language.label') }}</span>
    <span aria-hidden="true" class="language-selector__icon">文</span>
    <select
      :value="locale"
      :aria-label="t('language.label')"
      class="language-selector__select"
      @change="onChange"
    >
      <option value="ar">{{ t('language.ar') }}</option>
      <option value="en">{{ t('language.en') }}</option>
    </select>
  </label>
</template>

<script setup lang="ts">
import type { LocaleCode } from '~/i18n/types'

const { t } = useI18n()
const { locale, changeLocale } = useAppLocale()

async function onChange(event: Event): Promise<void> {
  const value = (event.target as HTMLSelectElement).value
  if (value === 'ar' || value === 'en') await changeLocale(value as LocaleCode)
}
</script>
