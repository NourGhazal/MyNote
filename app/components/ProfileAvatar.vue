<template>
  <span class="profile-avatar" :class="`profile-avatar--${props.size}`">
    <img
      v-if="avatarUrl"
      :src="avatarUrl"
      :alt="t('a11y.profilePhoto', { name: props.name })"
      referrerpolicy="no-referrer"
    >
    <span v-else aria-hidden="true">{{ getInitials(props.name) }}</span>
  </span>
</template>

<script setup lang="ts">
import { getInitials } from '~/utils/profile'

const props = withDefaults(defineProps<{
  name: string
  photoUrl?: string | null
  size?: 'small' | 'medium' | 'big'
}>(), {
  photoUrl: null,
  size: 'medium'
})

const { t } = useI18n()
const avatarUrl = useAvatarUrl(() => props.photoUrl)
</script>
