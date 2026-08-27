<script setup lang="ts">
import { localeHtmlAttributes } from '~/utils/locale'

const { locale } = useAppLocale()
const { t } = useI18n()

useHead(() => ({
  title: t('meta.title'),
  htmlAttrs: localeHtmlAttributes(locale.value)
}))
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
