import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import LanguageSelector from '~/components/LanguageSelector.vue'

describe('language selector', () => {
  it('renders translated labels and persists a language change', async () => {
    const wrapper = await mountSuspended(LanguageSelector)
    const select = wrapper.get('select')

    await select.setValue('ar')
    expect(select.attributes('aria-label')).toBe('اللغة')

    await select.setValue('en')
    await flushPromises()
    expect(document.cookie).toContain('mirsal_locale=en')
  })
})
