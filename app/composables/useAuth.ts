import { FirebaseError } from 'firebase/app'
import { EmailAuthProvider, reauthenticateWithCredential, signInWithEmailAndPassword, signOut, updatePassword } from 'firebase/auth'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { ref as storageRef, uploadBytesResumable } from 'firebase/storage'
import type { AuthState, UserProfile } from '~/types/models'
import { clearHeartSession, markHeartPending } from '~/utils/heart-session'
import { hasUsableProfile } from '~/utils/profile'

let initializationPromise: Promise<void> | null = null
const AVATAR_UPLOAD_TIMEOUT_MS = 10_000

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
    const snapshot = await getDoc(doc($firebase.db, 'Users', uid))
    if (!snapshot.exists() || !hasUsableProfile(snapshot.data())) return null

    const data = snapshot.data()
    return {
      uid,
      userName: data.userName.trim(),
      nickName: data.nickName?.trim() || data.userName.trim(),
      feedId: data.feedId.trim(),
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

  async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const user = $firebase.auth?.currentUser
    if (!user?.email) throw new Error($firebase.configurationError ?? 'Firebase is unavailable')

    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, currentPassword))
    await updatePassword(user, newPassword)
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

  async function updateAvatar(file: File): Promise<void> {
    const uid = state.value.userId
    if (!uid || !$firebase.db || !$firebase.storage) throw new Error($firebase.configurationError ?? 'Firebase is unavailable')

    const reference = storageRef($firebase.storage, `users/avatars/${uid}`)
    const upload = uploadBytesResumable(reference, file, { contentType: file.type, cacheControl: 'private, no-store' })
    let timedOut = false
    let stage = 'storage-upload'
    const timeout = setTimeout(() => {
      timedOut = upload.cancel()
    }, AVATAR_UPLOAD_TIMEOUT_MS)
    try {
      await upload
      clearTimeout(timeout)
      stage = 'profile-update'
      // Store an object locator, never a bearer-token download URL.
      const photoURL = `https://firebasestorage.googleapis.com/v0/b/${reference.bucket}/o/${encodeURIComponent(reference.fullPath)}?v=${Date.now()}`
      await updateDoc(doc($firebase.db, 'Users', uid), { photoURL })

      if (state.value.userId === uid && state.value.profile) {
        state.value.profile = { ...state.value.profile, photoURL }
      }
    } catch (error) {
      console.error('[avatar] Server update failed', { stage, timedOut, code: error instanceof FirebaseError ? error.code : null, error })
      if (timedOut) throw new Error(`Avatar upload timed out after ${AVATAR_UPLOAD_TIMEOUT_MS / 1000} seconds`, { cause: error })
      throw error
    } finally {
      clearTimeout(timeout)
    }
  }

  async function updatePartnerNickname(uid: string, nickName: string): Promise<void> {
    if (!$firebase.db) throw new Error($firebase.configurationError ?? 'Firebase is unavailable')
    await updateDoc(doc($firebase.db, 'Users', uid), { nickName })
  }

  function authErrorCode(error: unknown): string | null {
    return error instanceof FirebaseError ? error.code : null
  }

  return {
    state: readonly(state),
    initialize,
    login,
    logout,
    changePassword,
    retryProfile,
    updateAvatar,
    updatePartnerNickname,
    authErrorCode
  }
}
