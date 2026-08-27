import type { FirebaseServices } from './firebase'

declare module '#app' {
  interface NuxtApp {
    $firebase: FirebaseServices
  }
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $firebase: FirebaseServices
  }
}

export {}
