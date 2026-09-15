import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import { defineComponent } from 'vue'
import AppHeader from '~/components/AppHeader.vue'

const { toast } = vi.hoisted(() => ({ toast: vi.fn() }))
mockNuxtImport('useToast', () => () => ({ add: toast }))
mockNuxtImport('useAuth', () => () => ({ initialize: async () => {}, state: { userId: 'alice' } }))
mockNuxtImport('useI18n', () => () => ({ t: (key: string) => key }))

const Editor = defineComponent({
  props: ['open', 'file'],
  template: '<div />'
})

afterEach(() => vi.restoreAllMocks())

it('copies device bytes before editing, handles revoked access, and allows reselection', async () => {
  vi.spyOn(console, 'info').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const wrapper = await mountSuspended(AppHeader, {
    props: { profile: { uid: 'alice', userName: 'Alice', feedId: 'couple', photoURL: null } },
    global: {
      stubs: { AvatarEditorDialog: Editor, ProfileAvatar: true, ChangePasswordDialog: true, LanguageSelector: true }
    }
  })
  try {
    const input = wrapper.get('input[type="file"]')
    const element = input.element as HTMLInputElement
    const picker = wrapper.get('.avatar-upload')
    const editor = wrapper.findComponent(Editor)
    const source = new File(['photo bytes'], 'photo.HEIC', { type: '', lastModified: 123 })
    const bytes = await source.arrayBuffer()
    let finish!: (bytes: ArrayBuffer) => void
    const read = vi.spyOn(source, 'arrayBuffer').mockImplementation(() => new Promise(resolve => { finish = resolve }))
    const reset = vi.spyOn(element, 'value', 'set')
    Object.defineProperty(element, 'files', { configurable: true, value: [source] })

    await input.trigger('change')
    expect(read).toHaveBeenCalledTimes(1)
    expect(reset).not.toHaveBeenCalled()
    expect(picker.attributes('disabled')).toBeDefined()
    expect(editor.props('open')).toBe(false)

    finish(bytes)
    await flushPromises()
    const copy = editor.props('file') as File
    expect(copy).not.toBe(source)
    expect(copy.name).toBe(source.name)
    expect(copy.lastModified).toBe(123)
    read.mockRejectedValue(new DOMException('Permission revoked after selection', 'NotReadableError'))
    expect(await copy.arrayBuffer()).toEqual(bytes)
    expect(editor.props('open')).toBe(true)
    expect(picker.attributes('disabled')).toBeUndefined()

    const click = vi.spyOn(element, 'click').mockImplementation(() => {})
    await picker.trigger('click')
    expect(reset).toHaveBeenCalledWith('')
    expect(click).toHaveBeenCalledOnce()
    await input.trigger('change')
    await flushPromises()
    expect(editor.props('open')).toBe(false)
    expect(toast).toHaveBeenLastCalledWith(expect.objectContaining({
      title: 'avatar.readError', description: 'Permission revoked after selection'
    }))
    expect(picker.attributes('disabled')).toBeUndefined()

    read.mockResolvedValue(bytes)
    await input.trigger('change')
    await flushPromises()
    expect(editor.props('open')).toBe(true)
  } finally {
    wrapper.unmount()
  }
})
