export default defineNuxtConfig({
  compatibilityDate: '2026-01-15',
  devtools: { enabled: true },
  experimental: {
    // Safari before iOS 16.4 cannot resolve the entry chunk through an import map.
    entryImportMap: false
  },
  modules: ['@nuxt/ui', '@nuxtjs/i18n', '@nuxt/eslint'],
  nitro: {
    // Nuxt 4.6 renderer imports need Nitro's dev flags and virtual manifest.
    externals: { inline: ['nuxt/internal/'] }
  },
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      firebaseApiKey: '',
      firebaseAuthDomain: '',
      firebaseProjectId: '',
      firebaseStorageBucket: '',
      firebaseMessagingSenderId: '',
      firebaseAppId: '',
      firebaseAppCheckSiteKey: ''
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
        { key: 'favicon', rel: 'icon', type: 'image/svg+xml', href: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"%3E%3Cpath fill="%236f2737" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54z"/%3E%3C/svg%3E' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700&family=DM+Serif+Display&display=swap' }
      ]
    }
  }
})
