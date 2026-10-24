import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { enableAutoUnmount, flushPromises } from '@vue/test-utils'
import { useRouter } from '#app'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Katbketab from '~/pages/katbketab.vue'

// The public invitation does not need Firebase or reCAPTCHA.
vi.mock('~/plugins/firebase.client', () => ({ default: () => {} }))

const { initializeAuth } = vi.hoisted(() => ({ initializeAuth: vi.fn(async () => {}) }))
mockNuxtImport('useAuth', () => () => ({
  initialize: initializeAuth,
  state: { value: { userId: null } }
}))

enableAutoUnmount(afterEach)
afterEach(() => vi.restoreAllMocks())

describe('katbketab invitation', () => {
  it('counts down to Cairo time and translates the invitation when the language changes', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-11T11:00:00Z'))
    const wrapper = await mountSuspended(Katbketab, { route: '/katbketab' })
    await wrapper.get('select').setValue('en')
    await flushPromises()
    expect(wrapper.get('[data-countdown="days"]').text()).toBe('02')
    expect(wrapper.get('[data-countdown="hours"]').text()).toBe('01')
    expect(wrapper.get('[data-countdown="minutes"]').text()).toBe('45')
    expect(wrapper.get('main').text()).toContain('We are getting married')
    expect(wrapper.get('time').text()).toContain('2:45 PM')
    expect(wrapper.get('figure img').attributes('src')).toBeTruthy()
    expect(wrapper.get('a[target="_blank"]').attributes('href')).toContain('https://www.google.com/maps/')
    await wrapper.get('select').setValue('ar')
    await flushPromises()
    expect(wrapper.get('main').text()).toContain('ندعوكم لحضور عقد قران')
    wrapper.unmount()
  })

  it.each([
    ['2026-11-12T12:45:00Z', ['01', '00', '00', '00']],
    ['2026-11-12T12:46:00Z', ['00', '23', '59', '00']],
    ['2026-11-13T12:00:27Z', ['00', '00', '44', '33']]
  ])('always shows all four units at %s', async (now, values) => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse(now))
    const wrapper = await mountSuspended(Katbketab, { route: '/katbketab' })
    await wrapper.get('select').setValue('en')
    await flushPromises()
    const units = wrapper.findAll('[data-countdown]')
    expect(units.map(unit => unit.attributes('data-countdown'))).toEqual(['days', 'hours', 'minutes', 'seconds'])
    expect(units.map(unit => unit.text())).toEqual(values)
    expect(wrapper.get('#wedding-countdown [dir="ltr"]').attributes('dir')).toBe('ltr')
    expect(wrapper.get('#wedding-countdown > span').text()).toBe('Until we say I do')
    expect(wrapper.get('#wedding-countdown [dir="ltr"]').text()).toContain('Seconds')
    await wrapper.get('select').setValue('ar')
    await flushPromises()
    expect(wrapper.get('#wedding-countdown [dir="ltr"]').text()).toContain('ثوانٍ')
    wrapper.unmount()
  })

  it('never displays a negative countdown after the wedding', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-14T14:00:00Z'))
    const wrapper = await mountSuspended(Katbketab, { route: '/katbketab' })
    await wrapper.get('select').setValue('en')
    await flushPromises()
    expect(wrapper.get('[data-countdown="minutes"]').text()).toBe('00')
    expect(wrapper.get('[data-countdown="hours"]').text()).toBe('00')
    expect(wrapper.get('[data-countdown="days"]').text()).toBe('00')
    expect(wrapper.get('[data-countdown="seconds"]').text()).toBe('00')
    expect(wrapper.get('#wedding-countdown > span').text()).toBe('Our wedding day is here')
    wrapper.unmount()
  })
})
