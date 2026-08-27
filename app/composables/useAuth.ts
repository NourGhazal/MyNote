import { FirebaseError } from 'firebase/app'
import { signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import type { AuthState, UserProfile } from '~/types/models'
import { clearHeartSession, markHeartPending } from '~/utils/heart-session'
import { hasUsableProfile } from '~/utils/profile'

let initializationPromise: Promise<void> | null = null

const initialState = (): AuthState => ({
  initialized: false,
  loading: true,
  userId: null,
  profile: null,
  profileMissing: false,
  error: null
})

export function useAuth() {
  const state = useState<AuthState>('auth-state', initialState)
  const { $firebase } = useNuxtApp()

  async function loadProfile(uid: string): Promise<UserProfile | null> {
    if (!$firebase.db) return null
    const snapshot = await getDoc(doc($firebase.db, 'users', uid))
    if (!snapshot.exists() || !hasUsableProfile(snapshot.data())) return null

    const data = snapshot.data()
    return {
      uid,
      displayName: data.displayName.trim(),
      photoURL: data.photoURL?.trim() || null
    }
  }

  async function resolveProfile(uid: string): Promise<void> {
    try {
      const profile = await loadProfile(uid)
      if (state.value.userId !== uid) return
      state.value.profile = profile
      state.value.profileMissing = profile === null
      state.value.error = null
    } catch (error) {
      if (state.value.userId !== uid) return
      state.value.profile = null
      state.value.profileMissing = false
      state.value.error = error instanceof Error ? error.message : 'Profile lookup failed'
    }
  }

  function initialize(): Promise<void> {
    if (state.value.initialized) return Promise.resolve()
    if (initializationPromise) return initializationPromise

    if (!$firebase.auth) {
      state.value = {
        ...initialState(),
        initialized: true,
        loading: false,
        error: $firebase.configurationError
      }
      return Promise.resolve()
    }

    initializationPromise = new Promise((resolve) => {
      $firebase.auth?.onAuthStateChanged(async (user) => {
        state.value.userId = user?.uid ?? null
        state.value.profile = null
        state.value.profileMissing = false
        state.value.error = null

        if (user) await resolveProfile(user.uid)

        state.value.initialized = true
        state.value.loading = false
        resolve()
      }, (error) => {
        state.value = {
          ...initialState(),
          initialized: true,
          loading: false,
          error: error.message
        }
        resolve()
      })
    })

    return initializationPromise
  }

  async function login(email: string, password: string): Promise<void> {
    if (!$firebase.auth) throw new Error($firebase.configurationError ?? 'Firebase is unavailable')
    state.value.loading = true
    try {
      const credential = await signInWithEmailAndPassword($firebase.auth, email, password)
      state.value.userId = credential.user.uid
      await resolveProfile(credential.user.uid)
      markHeartPending(sessionStorage)
    } finally {
      state.value.loading = false
    }
  }

  async function logout(): Promise<void> {
    if (!$firebase.auth) return
    await signOut($firebase.auth)
    clearHeartSession(sessionStorage)
    state.value = { ...initialState(), initialized: true, loading: false }
    await navigateTo('/login')
  }

  async function retryProfile(): Promise<void> {
    if (!state.value.userId) return
    state.value.loading = true
    try {
      await resolveProfile(state.value.userId)
    } finally {
      state.value.loading = false
    }
  }

  function authErrorCode(error: unknown): string | null {
    return error instanceof FirebaseError ? error.code : null
  }

  return {
    state: readonly(state),
    initialize,
    login,
    logout,
    retryProfile,
    authErrorCode
  }
}
