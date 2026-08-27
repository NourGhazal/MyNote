<script setup lang="ts">
import type { UserProfile } from '~/types/models'

defineProps<{ profile: UserProfile }>()

const { t } = useI18n()
const auth = useAuth()
const loggingOut = ref(false)

async function logout(): Promise<void> {
  loggingOut.value = true
  try {
    await auth.logout()
  } finally {
    loggingOut.value = false
  }
}
</script>

<template>
  <header class="app-header">
    <div class="app-header__inner">
      <NuxtLink to="/" class="brand brand--header" :aria-label="t('brand.name')">
        <UIcon name="i-lucide-heart" class="brand__mark" aria-hidden="true" />
        <span>{{ t('brand.name') }}</span>
      </NuxtLink>

      <nav class="app-header__actions" :aria-label="t('a11y.mainNavigation')">
        <LanguageSelector />
        <div class="profile-chip">
          <ProfileAvatar :name="profile.userName" :photo-url="profile.photoURL" size="small" />
          <span class="profile-chip__name">{{ profile.userName }}</span>
        </div>
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-log-out"
          :loading="loggingOut"
          :aria-label="t('common.logout')"
          @click="logout"
        >
          <span class="header-logout-label">{{ t('common.logout') }}</span>
        </UButton>
      </nav>
    </div>
  </header>
</template>
