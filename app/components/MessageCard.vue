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
const imageViewerOpen = ref(false)
const imageViewer = useTemplateRef<HTMLElement>('imageViewer')
let previouslyFocused: HTMLElement | null = null

watch(imageViewerOpen, async (open) => {
  if (open) {
    previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    await nextTick()
    imageViewer.value?.querySelector<HTMLElement>('button')?.focus()
  } else {
    previouslyFocused?.focus()
  }
})

function closeImageViewer(): void {
  imageViewerOpen.value = false
}

function onImageViewerBackdrop(event: MouseEvent): void {
  if (event.target === event.currentTarget) closeImageViewer()
}

function onImageViewerKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeImageViewer()
    return
  }
  if (event.key !== 'Tab' || !imageViewer.value) return

  const closeButton = imageViewer.value.querySelector<HTMLElement>('button')
  if (!closeButton) return
  event.preventDefault()
  closeButton.focus()
}
</script>

<template>
  <article class="message-row" :class="owned ? 'message-row--own' : 'message-row--other'" :data-owner="owned ? 'current' : 'other'">
    <div class="message-card">
      <header class="message-card__header">
        <button
          v-if="author?.photoURL"
          type="button"
          class="message-card__avatar-button"
          :aria-label="t('a11y.openProfilePhoto', { name: authorName })"
          @click="imageViewerOpen = true"
        >
          <ProfileAvatar
            :name="authorName || '—'"
            :photo-url="author.photoURL"
            size="big"
          />
        </button>
        <ProfileAvatar
          v-else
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

    <Teleport to="body">
      <div v-if="imageViewerOpen" class="dialog-backdrop" @mousedown="onImageViewerBackdrop">
        <section
          ref="imageViewer"
          class="note-dialog avatar-viewer"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="`profile-photo-${message.id}`"
          @keydown="onImageViewerKeydown"
        >
          <header class="note-dialog__header">
            <h2 :id="`profile-photo-${message.id}`">{{ t('message.profilePhotoTitle', { name: authorName }) }}</h2>
            <UButton color="neutral" variant="ghost" icon="i-lucide-x" :aria-label="t('common.close')" @click="closeImageViewer" />
          </header>
          <img
            class="avatar-viewer__image"
            :src="author?.photoURL ?? undefined"
            :alt="t('a11y.profilePhoto', { name: authorName })"
            referrerpolicy="no-referrer"
          >
        </section>
      </div>
    </Teleport>
  </article>
</template>
