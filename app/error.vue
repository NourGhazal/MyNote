<script setup lang="ts">
import type { NuxtError } from '#app'
import { localeHtmlAttributes } from '~/utils/locale'

const props = defineProps<{ error: NuxtError }>()
const { t } = useI18n()
const { locale } = useAppLocale()
const messageKey = computed(() => props.error.statusCode === 404 ? 'notFound' : 'error')

useHead(() => ({
  title: `${t(`${messageKey.value}.title`)} · ${t('brand.name')}`,
  htmlAttrs: localeHtmlAttributes(locale.value),
  meta: [{ name: 'robots', content: 'noindex' }]
}))
</script>

<template>
  <UApp>
    <div class="login-page">
      <div class="login-page__texture" aria-hidden="true" />
      <a class="skip-link" href="#main-content">{{ t('a11y.skipToContent') }}</a>

      <header class="login-topbar">
        <div class="brand">
          <UIcon name="i-lucide-heart" class="brand__mark" aria-hidden="true" />
          <span>{{ t('brand.name') }}</span>
        </div>
        <LanguageSelector />
      </header>

      <main id="main-content" class="error-page" tabindex="-1">
        <div class="love-letter" aria-hidden="true">
          <span class="love-letter__line" />
          <span class="love-letter__heart">♥</span>
        </div>

        <div class="login-copy">
          <p class="error-page__code" dir="ltr">{{ error.statusCode }}</p>
          <h1>{{ t(`${messageKey}.title`) }}</h1>
          <p>{{ t(`${messageKey}.body`) }}</p>
        </div>

        <UButton size="xl" color="primary" icon="i-lucide-house" @click="clearError({ redirect: '/' })">
          {{ t('notFound.backHome') }}
        </UButton>
      </main>

      <p class="login-footer">{{ t('brand.tagline') }}</p>
    </div>
  </UApp>
</template>

<style scoped>
.error-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: min(42rem, calc(100% - 2.5rem));
  margin-inline: auto;
  padding-block: clamp(2rem, 6vw, 4rem);
  text-align: center;
}

.error-page .love-letter {
  display: block;
  width: min(14rem, 65%);
}

.error-page__code {
  margin-block-end: 0.75rem;
  color: var(--wine-700);
  font-family: "DM Serif Display", serif;
  font-size: clamp(4rem, 14vw, 6rem);
  line-height: 1;
}

.error-page h1 {
  font-size: clamp(1.75rem, 5vw, 2.75rem);
  line-height: 1.4;
}

.error-page .login-copy > p:last-child {
  margin-inline: auto;
  margin-block-end: 1.75rem;
}
</style>
