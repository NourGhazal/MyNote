<script setup lang="ts">
import type { MessageRecord, UserProfile } from '~/types/models'
import NoteComposer from '~/components/NoteComposer.vue'

const { t } = useI18n()
const auth = useAuth()
const feed = useMessageFeed()
const toast = useToast()
const composer = useTemplateRef<InstanceType<typeof NoteComposer>>('composer')
const creating = ref(false)
const activeMessage = ref<MessageRecord | null>(null)
const dialogMode = ref<'edit' | 'delete'>('edit')
const dialogOpen = ref(false)
const dialogBusy = ref(false)
const animationRunController = ref(0)

onMounted(() => feed.loadInitial())

async function createMessage(text: string): Promise<void> {
  const userId = auth.state.value.userId
  if (!userId) return
  creating.value = true
  try {
    await feed.create(text, userId)
    composer.value?.clear()
    toast.add({ title: t('composer.success'), color: 'success' })
  } catch {
    toast.add({ title: t('composer.error'), color: 'error' })
  } finally {
    creating.value = false
  }
}

async function renamePartner(partner: UserProfile, value: string): Promise<void> {
  const nickName = value.trim()
  if (!nickName || nickName.length > 50) {
    toast.add({ title: t('nickname.invalid'), color: 'error' })
    return
  }

  try {
    await auth.updatePartnerNickname(partner.uid, nickName)
    await feed.loadInitial()
    toast.add({ title: t('nickname.success'), color: 'success' })
  } catch {
    toast.add({ title: t('nickname.error'), color: 'error' })
  }
}

function openDialog(mode: 'edit' | 'delete', message: MessageRecord): void {
  dialogMode.value = mode
  activeMessage.value = message
  dialogOpen.value = true
}
function test(){
 
  console.log(animationRunController.value)
}

async function confirmDialog(text?: string): Promise<void> {
  if (!activeMessage.value) return
  dialogBusy.value = true
  try {
    if (dialogMode.value === 'edit' && text !== undefined) {
      await feed.update(activeMessage.value.id, text)
      toast.add({ title: t('edit.success'), color: 'success' })
    } else {
      await feed.remove(activeMessage.value.id)
      toast.add({ title: t('deletion.success'), color: 'success' })
    }
    dialogOpen.value = false
  } catch {
    toast.add({ title: dialogMode.value === 'edit' ? t('edit.error') : t('deletion.error'), color: 'error' })
  } finally {
    dialogBusy.value = false
  }
}
</script>

<template>
  <div class="home-page">
    <HeartWelcome :animation-run="animationRunController" />
    <div class="home-page__glow home-page__glow--one" aria-hidden="true" />
    <div class="home-page__glow home-page__glow--two" aria-hidden="true" />

    <div class="home-page__content">
      <NoteComposer ref="composer" :submitting="creating" @submit="createMessage" @play-hearts="()=>animationRunController++"/>

      <section class="feed-section" aria-labelledby="feed-title">
        <header class="feed-heading">
          <p class="eyebrow">{{ t('feed.eyebrow') }}</p>
          <h2 id="feed-title">{{ t('feed.title') }}</h2>
          <p>{{ t('feed.subtitle') }}</p>
        </header>

        <div v-if="feed.loading.value" class="feed-state" aria-live="polite">
          <span class="loading-petal" aria-hidden="true">♥</span>
          <p>{{ t('feed.loading') }}</p>
        </div>

        <div v-else-if="feed.error.value && feed.messages.value.length === 0" class="feed-state feed-state--error" role="alert">
          <p>{{ t('feed.error') }}</p>
          <UButton color="primary" variant="soft" @click="feed.loadInitial">{{ t('feed.retry') }}</UButton>
        </div>

        <div v-else-if="feed.messages.value.length === 0" class="feed-state feed-state--empty">
          <span class="feed-state__outline-heart" aria-hidden="true">♡</span>
          <h3>{{ t('feed.emptyTitle') }}</h3>
          <p>{{ t('feed.emptyBody') }}</p>
        </div>

        <div v-else class="message-list">
          <MessageCard
            v-for="message in feed.messages.value"
            :key="message.id"
            :message="message"
            :current-user-id="auth.state.value.userId ?? ''"
            @edit="openDialog('edit', $event)"
            @delete="openDialog('delete', $event)"
            @rename="renamePartner"
          />
        </div>

        <div v-if="feed.messages.value.length > 0" class="pagination-state" aria-live="polite">
          <p v-if="feed.error.value" class="field-error">{{ t('feed.error') }}</p>
          <UButton
            v-if="feed.hasMore.value"
            color="primary"
            variant="soft"
            size="lg"
            :loading="feed.loadingMore.value"
            :disabled="feed.loadingMore.value"
            @click="feed.loadMore"
          >
            {{ feed.loadingMore.value ? t('feed.loadingMore') : t('feed.loadMore') }}
          </UButton>
          <p v-else class="feed-end"><span aria-hidden="true">♥</span> {{ t('feed.end') }}</p>
        </div>
      </section>
    </div>

    <NoteDialog
      :open="dialogOpen"
      :mode="dialogMode"
      :initial-text="activeMessage?.text"
      :busy="dialogBusy"
      @close="dialogOpen = false"
      @confirm="confirmDialog"
    />
  </div>
</template>
