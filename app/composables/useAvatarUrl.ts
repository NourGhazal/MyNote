import { getBlob, ref as storageRef } from 'firebase/storage'

const MAX_AVATAR_BYTES = 5 * 1024 * 1024

function avatarPath(source: string, bucket: string): string | null {
  try {
    const url = new URL(source)
    if (url.protocol === 'gs:' && url.hostname === bucket) return url.pathname.slice(1)
    if (url.origin !== 'https://firebasestorage.googleapis.com') return null

    const match = url.pathname.match(/^\/v0\/b\/([^/]+)\/o\/(.+)$/)
    const sourceBucket = match?.[1]
    const encodedPath = match?.[2]
    if (!sourceBucket || !encodedPath || sourceBucket !== bucket) return null
    return decodeURIComponent(encodedPath)
  } catch {
    return null
  }
}

export function useAvatarUrl(source: () => string | null | undefined) {
  const url = ref<string | null>(null)
  const auth = useAuth()
  const { $firebase } = useNuxtApp()

  watchEffect((onCleanup) => {
    const storedUrl = source()
    const storage = $firebase.storage
    const bucket = storage?.app.options.storageBucket
    const path = storedUrl && bucket ? avatarPath(storedUrl, bucket) : null
    let objectUrl: string | null = null
    let cancelled = false

    url.value = null
    onCleanup(() => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    })

    if (!path || !storage || !auth.state.value.userId) return

    getBlob(storageRef(storage, path), MAX_AVATAR_BYTES).then((blob) => {
      if (cancelled || !auth.state.value.userId) return
      objectUrl = URL.createObjectURL(blob)
      url.value = objectUrl
    }).catch(() => {})
  })

  return url
}
