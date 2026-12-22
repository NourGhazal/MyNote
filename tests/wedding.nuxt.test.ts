import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { enableAutoUnmount, flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Wedding from '~/pages/wedding.vue'
import { decideAuthRoute } from '~/utils/auth-routing'

vi.mock('~/plugins/firebase.client', () => ({ default: () => {} }))
const { initializeAuth } = vi.hoisted(() => ({ initializeAuth: vi.fn(async () => {}) }))
mockNuxtImport('useAuth', () => () => ({
  initialize: initializeAuth,
  state: { value: { userId: null } }
}))

enableAutoUnmount(afterEach)
afterEach(() => vi.restoreAllMocks())

describe('wedding invitation', () => {
  it('is public and counts down to 15 January at 6 PM Cairo time in both languages', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2027-01-14T14:57:56Z'))
    initializeAuth.mockClear()
    const wrapper = await mountSuspended(Wedding, { route: '/wedding' })
    expect(decideAuthRoute('/wedding', null)).toBe('allow')
    expect(initializeAuth).not.toHaveBeenCalled()
    await wrapper.get('select').setValue('en')
    await flushPromises()
    expect(wrapper.findAll('[data-countdown]').map(unit => unit.text())).toEqual(['01', '01', '02', '04'])
    expect(wrapper.get('time').attributes('datetime')).toBe('2027-01-15T18:00:00+02:00')
    expect(wrapper.get('time').text()).toContain('6:00 PM')
    expect(wrapper.get('main').text()).toContain('celebrate our wedding')
    expect(wrapper.get('main').text()).toContain('Venue to be announced')
    await wrapper.get('select').setValue('ar')
    await flushPromises()
    expect(wrapper.get('main').text()).toContain('للاحتفال بزفاف')
    expect(wrapper.get('.wedding-page').attributes('dir')).toBe('rtl')
    expect(wrapper.get('main').text()).not.toContain('weddingActual.')
  })

  it.each(['2027-01-15T16:00:00Z', '2027-01-16T16:00:00Z'])(
    'shows the celebration message without a negative countdown at %s', async (date) => {
      vi.spyOn(Date, 'now').mockReturnValue(Date.parse(date))
      const wrapper = await mountSuspended(Wedding, { route: '/wedding' })
      await wrapper.get('select').setValue('en')
      await flushPromises()
      expect(wrapper.findAll('[data-countdown]')).toHaveLength(0)
      expect(wrapper.get('#wedding-countdown').text()).toBe('Our wedding day is here')
    }
  )
})
