import { getApp, getApps, initializeApp } from 'firebase/app'
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'
import type { FirebaseServices } from '~/types/firebase'

const dummyPattern = /^(dummy|0{6,}|1:0{6,})/i

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig().public
  const firebaseConfig = {
    apiKey: config.firebaseApiKey,
    authDomain: config.firebaseAuthDomain,
    projectId: config.firebaseProjectId,
    storageBucket: config.firebaseStorageBucket,
    messagingSenderId: config.firebaseMessagingSenderId,
    appId: config.firebaseAppId
  }
  const missing = Object.entries(firebaseConfig)
    .filter(([, value]) => !value || dummyPattern.test(String(value)))
    .map(([key]) => key)

  if (missing.length > 0) {
    const configurationError = `Firebase configuration is missing or still uses dummy values: ${missing.join(', ')}`
    if (import.meta.dev) console.error(configurationError)

    const services: FirebaseServices = {
      app: null,
      auth: null,
      db: null,
      storage: null,
      configurationError
    }

    return {
      provide: {
        firebase: services
      }
    }
  }

  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)

  if (config.firebaseAppCheckSiteKey) {
    initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(config.firebaseAppCheckSiteKey),
      isTokenAutoRefreshEnabled: true
    })
  }

  const services: FirebaseServices = {
    app,
    auth: getAuth(app),
    db: getFirestore(app),
    storage: getStorage(app),
    configurationError: null
  }

  return {
    provide: {
      firebase: services
    }
  }
})
