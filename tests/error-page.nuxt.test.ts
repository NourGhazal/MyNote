import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { enableAutoUnmount, flushPromises } from '@vue/test-utils'
import { createError, useRouter } from '#app'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ErrorPage from '~/error.vue'
import authMiddleware from '~/middleware/auth.global'

vi.mock('~/plugins/firebase.client', () => ({ default: () => {} }))

const { clearErrorMock, initializeAuth } = vi.hoisted(() => ({
  clearErrorMock: vi.fn(),
  initializeAuth: vi.fn(async () => {})
}))
mockNuxtImport('clearError', () => clearErrorMock)
mockNuxtImport('useAuth', () => () => ({
  initialize: initializeAuth,
  state: { value: { userId: null } }
}))

enableAutoUnmount(afterEach)
afterEach(() => vi.clearAllMocks())

describe('not-found page', () => {
  it('switches languages and clears the error when returning home', async () => {
    const wrapper = await mountSuspended(ErrorPage, {
      props: { error: createError({ statusCode: 404 }) }
    })

    await wrapper.get('select').setValue('en')
    await flushPromises()
    expect(wrapper.get('h1').text()).toBe('This page lost its way')
    expect(wrapper.get('main').text()).toContain('404')
    expect(wrapper.get('main button').text()).toBe('Back to home')

    await wrapper.get('select').setValue('ar')
    await flushPromises()
    expect(wrapper.get('h1').text()).toBe('هذه الصفحة تاهت عن عنوانها')
    expect(wrapper.get('main button').text()).toBe('العودة إلى الرئيسية')

    await wrapper.get('main button').trigger('click')
    expect(clearErrorMock).toHaveBeenCalledWith({ redirect: '/' })

    await wrapper.setProps({ error: createError({ statusCode: 500 }) })
    expect(wrapper.get('h1').text()).toBe('حدث خطأ ما')
  })

  it('allows unknown URLs through without requiring authentication', async () => {
    const router = useRouter()
    const destination = router.resolve('/missing/nested-page')
    initializeAuth.mockClear()

    expect(await authMiddleware(destination, router.currentRoute.value)).toBeUndefined()
    expect(initializeAuth).not.toHaveBeenCalled()
  })
})
