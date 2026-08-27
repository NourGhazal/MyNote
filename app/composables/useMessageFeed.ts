import type { MessageCursor, MessageRecord } from '~/types/models'
import { mergeUniqueMessages } from '~/utils/message'
import { useMessageRepository } from '~/repositories/useMessageRepository'

export function useMessageFeed() {
  const repository = useMessageRepository()
  const { feedId } = useCurrentFeed()
  const messages = ref<MessageRecord[]>([])
  const cursor = shallowRef<MessageCursor | null>(null)
  const loading = ref(false)
  const loadingMore = ref(false)
  const hasMore = ref(true)
  const error = ref<unknown>(null)

  async function loadInitial(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const page = await repository.fetchPage(feedId.value)
      messages.value = page.messages
      cursor.value = page.cursor
      hasMore.value = page.hasMore
    } catch (caught) {
      error.value = caught
    } finally {
      loading.value = false
    }
  }

  async function loadMore(): Promise<void> {
    if (loadingMore.value || !hasMore.value || !cursor.value) return
    loadingMore.value = true
    error.value = null
    try {
      const page = await repository.fetchPage(feedId.value, cursor.value)
      messages.value = mergeUniqueMessages(messages.value, page.messages)
      cursor.value = page.cursor
      hasMore.value = page.hasMore
    } catch (caught) {
      error.value = caught
    } finally {
      loadingMore.value = false
    }
  }

  async function create(text: string, authorId: string): Promise<void> {
    await repository.createMessage({ feedId: feedId.value, authorId, text })
    await loadInitial()
  }

  async function update(messageId: string, text: string): Promise<void> {
    const updated = await repository.updateMessage({ feedId: feedId.value, messageId, text })
    messages.value = messages.value.map(message => message.id === messageId ? updated : message)
  }

  async function remove(messageId: string): Promise<void> {
    await repository.deleteMessage(feedId.value, messageId)
    messages.value = messages.value.filter(message => message.id !== messageId)
  }

  return {
    messages: readonly(messages),
    loading: readonly(loading),
    loadingMore: readonly(loadingMore),
    hasMore: readonly(hasMore),
    error: readonly(error),
    loadInitial,
    loadMore,
    create,
    update,
    remove
  }
}
