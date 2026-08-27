export function getInitials(userName: string): string {
  const parts = userName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return parts.slice(0, 2).map(part => part[0]?.toLocaleUpperCase() ?? '').join('')
}

export function hasUsableProfile(value: unknown): value is { userName: string, photoURL?: string | null } {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return typeof candidate.userName === 'string'
    && candidate.userName.trim().length > 0
    && (candidate.photoURL === undefined || candidate.photoURL === null || typeof candidate.photoURL === 'string')
}
