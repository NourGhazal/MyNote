import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { initializeApp } from 'firebase/app'
import { getBlob, getStorage } from 'firebase/storage'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { useNuxtApp } from '#app'
import { useAvatarUrl } from '~/composables/useAvatarUrl'

vi.mock('firebase/storage', async (original) => ({
  ...await original<typeof import('firebase/storage')>(),
  getBlob: vi.fn()
}))
mockNuxtImport('useAuth', () => () => ({ state: authState, initialize: async () => {} }))
const authState = ref({ userId: 'alice' as string | null })
const bucket = 'demo-mirsal-rules-test.appspot.com'
const photoUrl = ref(`https://firebasestorage.googleapis.com/v0/b/${bucket}/o/users%2Favatars%2Falice?alt=media&token=old-public-token`)
const Avatar = defineComponent({
  setup() { return { url: useAvatarUrl(() => photoUrl.value) } },
  template: '<img v-if="url" :src="url">'
})

afterEach(() => vi.restoreAllMocks())

describe('authenticated avatar loading', () => {
  it('uses authenticated bytes, rejects foreign URLs, and discards downloads after logout', async () => {
    useNuxtApp().$firebase.storage = getStorage(initializeApp({ storageBucket: bucket }, 'avatar-test'))
    const create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:private-avatar')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    vi.mocked(getBlob).mockResolvedValue(new Blob(['image'], { type: 'image/png' }))
    const wrapper = await mountSuspended(Avatar)
    await flushPromises()

    expect(wrapper.find('img').attributes('src')).toBe('blob:private-avatar')
    expect(getBlob).toHaveBeenCalledWith(expect.objectContaining({ bucket, fullPath: 'users/avatars/alice' }), 5 * 1024 * 1024)
    photoUrl.value = 'gs://foreign-bucket/users/avatars/alice'
    await flushPromises()
    expect(wrapper.find('img').exists()).toBe(false)
    expect(revoke).toHaveBeenCalledWith('blob:private-avatar')
    expect(getBlob).toHaveBeenCalledTimes(1)

    let finish!: (blob: Blob) => void
    vi.mocked(getBlob).mockImplementation(() => new Promise(resolve => { finish = resolve }))
    photoUrl.value = `gs://${bucket}/users/avatars/alice`
    await flushPromises()
    authState.value.userId = null
    await flushPromises()
    finish(new Blob(['late image']))
    await flushPromises()
    expect(wrapper.find('img').exists()).toBe(false)
    expect(create).toHaveBeenCalledTimes(1)

    vi.mocked(getBlob).mockRejectedValue(new Error('storage/unauthorized'))
    authState.value.userId = 'alice'
    await flushPromises()
    expect(wrapper.find('img').exists()).toBe(false)
    wrapper.unmount()
  })
})
