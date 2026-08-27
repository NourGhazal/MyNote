import { describe, expect, it } from 'vitest'
import type { MessageRecord } from '~/types/models'
import {
  MESSAGE_MAX_LENGTH,
  isMessageOwner,
  mergeUniqueMessages,
  normalizeMessageText,
  validateMessage
} from '~/utils/message'

function message(id: string, authorId = 'alice'): MessageRecord {
  return {
    id,
    feedId: 'shared',
    authorId,
    text: `note ${id}`,
    createdAt: null,
    updatedAt: null,
    author: null
  }
}

describe('message policy', () => {
  it('trims valid text and rejects empty or oversized notes', () => {
    expect(normalizeMessageText('  hello  ')).toBe('hello')
    expect(validateMessage(' \n ')).toBe('required')
    expect(validateMessage('a'.repeat(MESSAGE_MAX_LENGTH))).toBeNull()
    expect(validateMessage('a'.repeat(MESSAGE_MAX_LENGTH + 1))).toBe('tooLong')
  })

  it('allows edit and delete controls only for the author', () => {
    expect(isMessageOwner(message('one'), 'alice')).toBe(true)
    expect(isMessageOwner(message('one'), 'bob')).toBe(false)
    expect(isMessageOwner(message('one'), null)).toBe(false)
  })

  it('appends cursor pages without duplicate records and preserves order', () => {
    const merged = mergeUniqueMessages(
      [message('newest'), message('cursor')],
      [message('cursor'), message('older'), message('oldest')]
    )

    expect(merged.map(item => item.id)).toEqual(['newest', 'cursor', 'older', 'oldest'])
  })
})
