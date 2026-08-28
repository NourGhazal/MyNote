<script setup lang="ts">
import type { MessageRecord } from '~/types/models'
import { isMessageOwner } from '~/utils/message'

const props = defineProps<{
  message: MessageRecord
  currentUserId: string
}>()

const emit = defineEmits<{
  edit: [message: MessageRecord]
  delete: [message: MessageRecord]
}>()

const { t } = useI18n()
const auth = useAuth()
const { formatDate } = useLocalizedDate()
const owned = computed(() => isMessageOwner(props.message, props.currentUserId))
const author = computed(() => owned.value ? auth.state.value.profile ?? props.message.author : props.message.author)
const authorName = computed(() => author.value?.userName ?? '')
const dateText = computed(() => props.message.createdAt ? formatDate(props.message.createdAt.toDate()) : t('message.unknownDate'))
</script>

<template>
  <article class="message-row" :class="owned ? 'message-row--own' : 'message-row--other'" :data-owner="owned ? 'current' : 'other'">
    <div class="message-card">
      <header class="message-card__header">
        <ProfileAvatar
          :name="authorName || '—'"
          :photo-url="author?.photoURL"
          size="big"
        />
        <div class="message-card__identity">
          <h1 class="text-black text-xl">{{ authorName }}</h1>
          <time :datetime="message.createdAt?.toDate().toISOString()">{{ dateText }}</time>
        </div>

        <div v-if="owned" class="message-card__actions" :aria-label="t('a11y.messageActions')">
          <UButton
           class="text-black"
            variant="ghost"
            size="sm"
            icon="i-lucide-pencil"
            :aria-label="t('message.editAction')"
            @click="emit('edit', message)"
          />
          <UButton
            color="error"
            variant="ghost"
            size="sm"
            icon="i-lucide-trash-2"
            :aria-label="t('message.deleteAction')"
            @click="emit('delete', message)"
          />
        </div>
      </header>

      <p class="message-card__text text-xl" dir="auto">{{ message.text }}</p>
      <p v-if="message.updatedAt" class="message-card__edited">{{ t('message.edited') }}</p>
    </div>
  </article>
</template>
