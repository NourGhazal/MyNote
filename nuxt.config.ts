export default defineNuxtConfig({
  compatibilityDate: '2026-01-15',
  devtools: { enabled: true },
  modules: ['@nuxt/ui', '@nuxtjs/i18n', '@nuxt/eslint'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      firebaseApiKey: '',
      firebaseAuthDomain: '',
      firebaseProjectId: '',
      firebaseStorageBucket: '',
      firebaseMessagingSenderId: '',
      firebaseAppId: '',
      firebaseFeedId: 'shared'
    }
  },
  i18n: {
    defaultLocale: 'ar',
    strategy: 'no_prefix',
    langDir: 'locales',
    locales: [
      { code: 'ar', name: 'العربية', file: 'ar.ts', language: 'ar' },
      { code: 'en', name: 'English', file: 'en.ts', language: 'en' }
    ],
    detectBrowserLanguage: false,
    compilation: {
      strictMessage: true,
      escapeHtml: true
    },
    vueI18n: './i18n.config.ts'
  },
  typescript: {
    strict: true,
    typeCheck: true
  },
  app: {
    head: {
      title: 'مرسال الحبايب',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#6f2737' },
        { name: 'description', content: 'مرسال الحبايب - رسائل خاصة لمن تحب' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700&family=DM+Serif+Display&display=swap' }
      ]
    }
  }
})
