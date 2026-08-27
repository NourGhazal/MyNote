import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import MessageCard from '~/components/MessageCard.vue'
import type { MessageRecord } from '~/types/models'

function message(authorId: string): MessageRecord {
  return {
    id: 'note-1',
    feedId: 'shared',
    authorId,
    text: 'رسالة mixed with English',
    createdAt: null,
    updatedAt: null,
    author: { uid: authorId, displayName: 'Fatma Nour', photoURL: null }
  }
}

describe('message presentation', () => {
  it('shows physical-right ownership styling and author controls in RTL and LTR', async () => {
    for (const direction of ['rtl', 'ltr']) {
      document.documentElement.dir = direction
      const wrapper = await mountSuspended(MessageCard, {
        props: { message: message('alice'), currentUserId: 'alice' }
      })

      expect(wrapper.attributes('data-owner')).toBe('current')
      expect(wrapper.classes()).toContain('message-row--own')
      expect(wrapper.find('.message-card__text').attributes('dir')).toBe('auto')
      expect(wrapper.findAll('button')).toHaveLength(2)
      wrapper.unmount()
    }
  })

  it('shows physical-left styling without controls for another user', async () => {
    const wrapper = await mountSuspended(MessageCard, {
      props: { message: message('bob'), currentUserId: 'alice' }
    })

    expect(wrapper.attributes('data-owner')).toBe('other')
    expect(wrapper.classes()).toContain('message-row--other')
    expect(wrapper.findAll('button')).toHaveLength(0)
  })
})
