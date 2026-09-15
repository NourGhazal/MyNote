import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check'
import { getAuth } from 'firebase/auth'
import { expect, it, vi } from 'vitest'
import { useNuxtApp, useRuntimeConfig } from '#app'
import firebasePlugin from '~/plugins/firebase.client'

vi.mock('firebase/app-check', () => ({
  initializeAppCheck: vi.fn(),
  ReCaptchaEnterpriseProvider: vi.fn(function () {})
}))
vi.mock('firebase/auth', async (original) => {
  const auth = await original<typeof import('firebase/auth')>()
  return { ...auth, getAuth: vi.fn(auth.getAuth) }
})

it('initializes configured App Check before Firebase Auth with automatic token refresh', async () => {
  const config = useRuntimeConfig().public
  Object.assign(config, {
    firebaseApiKey: 'test-api-key', firebaseAuthDomain: 'demo.firebaseapp.com',
    firebaseProjectId: 'demo-test', firebaseStorageBucket: 'demo-test.appspot.com',
    firebaseMessagingSenderId: '123456', firebaseAppId: 'test-app', firebaseAppCheckSiteKey: ''
  })
  vi.clearAllMocks()
  await firebasePlugin(useNuxtApp())
  expect(initializeAppCheck).not.toHaveBeenCalled()

  vi.clearAllMocks()
  config.firebaseAppCheckSiteKey = 'test-site-key'
  await firebasePlugin(useNuxtApp())
  expect(ReCaptchaEnterpriseProvider).toHaveBeenCalledWith('test-site-key')
  expect(initializeAppCheck).toHaveBeenCalledWith(expect.anything(), {
    provider: expect.any(ReCaptchaEnterpriseProvider), isTokenAutoRefreshEnabled: true
  })
  expect(vi.mocked(initializeAppCheck).mock.invocationCallOrder[0])
    .toBeLessThan(vi.mocked(getAuth).mock.invocationCallOrder[0]!)
})
