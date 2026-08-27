import type { MessageRecord } from '~/types/models'

export const MESSAGE_MAX_LENGTH = 2000

export type MessageValidationError = 'required' | 'tooLong' | null

export function normalizeMessageText(value: string): string {
  return value.trim()
}

export function validateMessage(value: string): MessageValidationError {
  const text = normalizeMessageText(value)

  if (text.length === 0) return 'required'
  if (text.length > MESSAGE_MAX_LENGTH) return 'tooLong'
  return null
}

export function isMessageOwner(message: Pick<MessageRecord, 'authorId'>, userId: string | null): boolean {
  return userId !== null && message.authorId === userId
}

export function mergeUniqueMessages(current: MessageRecord[], incoming: MessageRecord[]): MessageRecord[] {
  const seen = new Set(current.map(message => message.id))
  return [...current, ...incoming.filter(message => !seen.has(message.id))]
}
