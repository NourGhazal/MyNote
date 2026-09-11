export function getInitials(userName: string): string {
  const parts = userName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return parts.slice(0, 2).map(part => part[0]?.toLocaleUpperCase() ?? '').join('')
}

export function hasUsableProfile(value: unknown): value is { userName: string, nickName?: string, feedId: string, photoURL?: string | null } {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return typeof candidate.userName === 'string'
    && candidate.userName.trim().length > 0
    && (candidate.nickName === undefined || typeof candidate.nickName === 'string')
    && typeof candidate.feedId === 'string'
    && candidate.feedId.trim().length > 0
    && (candidate.photoURL === undefined || candidate.photoURL === null || typeof candidate.photoURL === 'string')
}

export const AVATAR_MAX_BYTES = 5 * 1024 * 1024
export const AVATAR_SOURCE_MAX_BYTES = 25 * 1024 * 1024
const AVATAR_EXTENSION = /\.(?:avif|bmp|gif|hei[cf]|ico|jfif|jpe?g|png|svg|tiff?|webp)$/i

export function validateAvatarFile(file: Pick<File, 'name' | 'size' | 'type'>, maxBytes = AVATAR_MAX_BYTES): 'type' | 'size' | null {
  if (!file.type.startsWith('image/') && !AVATAR_EXTENSION.test(file.name)) return 'type'
  return file.size > maxBytes ? 'size' : null
}
