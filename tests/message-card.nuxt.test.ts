import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import MessageCard from '~/components/MessageCard.vue'
import type { MessageRecord } from '~/types/models'

mockNuxtImport('useAvatarUrl', () => (source: () => string | null | undefined) => computed(() => source() ? 'blob:authenticated-avatar' : null))

function message(authorId: string, photoURL: string | null = null): MessageRecord {
  return {
    id: 'note-1',
    authorId,
    text: 'رسالة mixed with English',
    createdAt: null,
    updatedAt: null,
    author: { uid: authorId, userName: 'Fatma Nour', nickName: 'My Love', feedId: 'couple', photoURL }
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

  it('shows the nickname and lets a partner edit it inline', async () => {
    const wrapper = await mountSuspended(MessageCard, {
      props: { message: message('bob'), currentUserId: 'alice' }
    })

    expect(wrapper.attributes('data-owner')).toBe('other')
    expect(wrapper.classes()).toContain('message-row--other')
    expect(wrapper.find('h1').text()).toBe('My Love')
    expect(wrapper.findAll('button')).toHaveLength(1)

    await wrapper.find('button').trigger('click')
    const input = wrapper.find('input')
    expect(input.element.value).toBe('My Love')
    await input.setValue('Habibi')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('rename')?.[0]?.[1]).toBe('Habibi')
  })

  it('opens an uploaded author photo', async () => {
    const photoURL = 'https://example.com/avatar.jpg'
    const wrapper = await mountSuspended(MessageCard, {
      props: { message: message('bob', photoURL), currentUserId: 'alice' }
    })

    await wrapper.find('.message-card__avatar-button').trigger('click')
    expect(document.body.querySelector<HTMLImageElement>('.avatar-viewer__image')?.src).toBe('blob:authenticated-avatar')
    wrapper.unmount()
  })
})
