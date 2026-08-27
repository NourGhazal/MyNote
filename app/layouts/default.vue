<script setup lang="ts">
const { t } = useI18n()
const auth = useAuth()
const { $firebase } = useNuxtApp()

onMounted(() => auth.initialize())
</script>

<template>
  <div class="app-shell">
    <a class="skip-link" href="#main-content">{{ t('a11y.skipToContent') }}</a>

    <ClientOnly>
      <div v-if="!auth.state.value.initialized || auth.state.value.loading" class="center-state">
        <span class="brand__mark brand__mark--large" aria-hidden="true">♥</span>
        <p>{{ t('auth.checking') }}</p>
      </div>

      <div v-else-if="auth.state.value.error && $firebase.configurationError" class="center-state">
        <div class="state-card">
          <span class="state-card__icon" aria-hidden="true">!</span>
          <h1>{{ t('auth.configurationTitle') }}</h1>
          <p>{{ t('auth.configurationBody') }}</p>
        </div>
      </div>

      <div v-else-if="auth.state.value.error" class="center-state">
        <div class="state-card">
          <span class="state-card__icon" aria-hidden="true">!</span>
          <h1>{{ t('auth.profileErrorTitle') }}</h1>
          <p>{{ t('auth.profileErrorBody') }}</p>
          <UButton color="primary" variant="soft" @click="auth.retryProfile">
            {{ t('auth.retryProfile') }}
          </UButton>
        </div>
      </div>

      <div v-else-if="auth.state.value.profileMissing || !auth.state.value.profile" class="center-state">
        <div class="state-card">
          <span class="brand__mark brand__mark--large" aria-hidden="true">♡</span>
          <h1>{{ t('auth.missingProfileTitle') }}</h1>
          <p>{{ t('auth.missingProfileBody') }}</p>
          <UButton color="primary" variant="soft" @click="auth.logout">
            {{ t('common.logout') }}
          </UButton>
        </div>
      </div>

      <template v-else>
        <AppHeader :profile="auth.state.value.profile" />
        <main id="main-content" tabindex="-1">
          <slot />
        </main>
      </template>

      <template #fallback>
        <div class="center-state">
          <span class="brand__mark brand__mark--large" aria-hidden="true">♥</span>
          <p>{{ t('auth.checking') }}</p>
        </div>
      </template>
    </ClientOnly>
  </div>
</template>
