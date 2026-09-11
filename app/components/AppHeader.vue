<script setup lang="ts">
import type { UserProfile } from '~/types/models'
import { AVATAR_SOURCE_MAX_BYTES, validateAvatarFile } from '~/utils/profile'

defineProps<{ profile: UserProfile }>()

const { t } = useI18n()
const auth = useAuth()
const toast = useToast()
const loggingOut = ref(false)
const uploadingAvatar = ref(false)
const passwordDialogOpen = ref(false)
const avatarInput = useTemplateRef<HTMLInputElement>('avatarInput')
const avatarEditorOpen = ref(false)
const avatarFile = ref<File | null>(null)

function openAvatarPicker(): void {
  if (!avatarInput.value) return
  avatarInput.value.value = ''
  avatarInput.value.click()
}

function chooseAvatar(event: Event): void {
  const input = event.currentTarget as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  console.info('[avatar] Selected image', { name: file.name, type: file.type, size: file.size, lastModified: file.lastModified })

  const validationError = validateAvatarFile(file, AVATAR_SOURCE_MAX_BYTES)
  if (validationError) {
    toast.add({ title: t(`avatar.${validationError}Error`), color: 'error' })
    return
  }

  avatarFile.value = file
  avatarEditorOpen.value = true
}

function closeAvatarEditor(): void {
  avatarEditorOpen.value = false
  avatarFile.value = null
}

async function uploadAvatar(file: File): Promise<void> {
  avatarEditorOpen.value = false
  uploadingAvatar.value = true
  try {
    await auth.updateAvatar(file)
    toast.add({ title: t('avatar.success'), color: 'success' })
  } catch (error) {
    console.error('[avatar] Upload failed', error)
    toast.add({ title: error instanceof Error ? error.message : t('avatar.uploadError'), color: 'error' })
  } finally {
    uploadingAvatar.value = false
    avatarFile.value = null
  }
}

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
          <button
            type="button"
            class="avatar-upload"
            :class="{ 'avatar-upload--busy': uploadingAvatar }"
            :disabled="uploadingAvatar"
            :aria-label="t('avatar.open')"
            @click="openAvatarPicker"
          >
            <ProfileAvatar :name="profile.userName" :photo-url="profile.photoURL" size="small" />
            <UIcon v-if="uploadingAvatar" name="i-lucide-loader-circle" class="avatar-upload__spinner" aria-hidden="true" />
          </button>
          <input
            ref="avatarInput"
            class="sr-only"
            type="file"
            tabindex="-1"
            accept="image/*,.heic,.heif"
            :aria-label="t('avatar.choose')"
            @change="chooseAvatar"
          >
          <span class="profile-chip__name brand">{{ profile.userName }}</span>
        </div>
        <UButton
          variant="ghost"
          icon="i-lucide-key-round"
          :aria-label="t('password.open')"
          @click="passwordDialogOpen = true"
        >
          <span class="header-password-label">{{ t('password.open') }}</span>
        </UButton>
        <UButton
          class="text-black"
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
    <ChangePasswordDialog :open="passwordDialogOpen" @close="passwordDialogOpen = false" />
    <AvatarEditorDialog :open="avatarEditorOpen" :file="avatarFile" @close="closeAvatarEditor" @choose="openAvatarPicker" @save="uploadAvatar" />
  </header>
</template>
