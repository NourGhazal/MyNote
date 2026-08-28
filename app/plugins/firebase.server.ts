export default defineNuxtPlugin(() => ({
  provide: {
    firebase: {
      app: null,
      auth: null,
      db: null,
      storage: null,
      configurationError: null
    }
  }
}))
