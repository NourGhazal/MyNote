import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { useNuxtApp } from '#app'
import { describe, expect, it } from 'vitest'
import LanguageSelector from '~/components/LanguageSelector.vue'
import localePlugin from '~/plugins/locale'

describe('language selector', () => {
  it('renders translated labels and persists a language change', async () => {
    const wrapper = await mountSuspended(LanguageSelector)
    const select = wrapper.get('select')

    await select.setValue('ar')
    expect(select.attributes('aria-label')).toBe('اللغة')

    await select.setValue('en')
    await flushPromises()
    expect(document.cookie).toContain('mirsal_locale=en')
    expect(localStorage.getItem('mirsal_locale')).toBe('en')
    wrapper.unmount()
  })

  it('restores the stored preference on startup and synchronizes the cookie', async () => {
    const nuxtApp = useNuxtApp()
    document.cookie = 'mirsal_locale=ar; path=/'
    localStorage.setItem('mirsal_locale', 'en')

    await localePlugin(nuxtApp)
    await nuxtApp.callHook('app:mounted', nuxtApp.vueApp)

    expect(nuxtApp.$i18n.locale.value).toBe('en')
    expect(document.cookie).toContain('mirsal_locale=en')
  })
})
