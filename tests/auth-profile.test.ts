import { describe, expect, it } from 'vitest'
import { decideAuthRoute } from '~/utils/auth-routing'
import { AVATAR_MAX_BYTES, AVATAR_SOURCE_MAX_BYTES, hasUsableProfile, validateAvatarFile } from '~/utils/profile'

describe('authentication route decisions', () => {
  it('protects private routes while allowing login and the katbketab invitation', () => {
    expect(decideAuthRoute('/', null)).toBe('login')
    expect(decideAuthRoute('/anything', null)).toBe('login')
    expect(decideAuthRoute('/login', null)).toBe('allow')
    expect(decideAuthRoute('/katbketab', null)).toBe('allow')
    expect(decideAuthRoute('/katbketab', 'alice')).toBe('allow')
    expect(decideAuthRoute('/katbketab/private', null)).toBe('login')
  })

  it('redirects authenticated users away from login', () => {
    expect(decideAuthRoute('/login', 'alice')).toBe('home')
    expect(decideAuthRoute('/', 'alice')).toBe('allow')
  })
})

describe('profile gating', () => {
  it('requires a matching profile with a non-empty display name', () => {
    expect(hasUsableProfile(undefined)).toBe(false)
    expect(hasUsableProfile({})).toBe(false)
    expect(hasUsableProfile({ userName: 'Fatma' })).toBe(false)
    expect(hasUsableProfile({ userName: '   ', feedId: 'couple' })).toBe(false)
    expect(hasUsableProfile({ userName: 'Fatma', feedId: 'couple', photoURL: 42 })).toBe(false)
    expect(hasUsableProfile({ userName: 'Fatma', nickName: 42, feedId: 'couple' })).toBe(false)
    expect(hasUsableProfile({ userName: 'Fatma', feedId: 'couple', photoURL: null })).toBe(true)
  })

  it('accepts image MIME types and common extensions up to 5 MB', () => {
    expect(validateAvatarFile({ name: 'photo.avif', type: 'image/avif', size: AVATAR_MAX_BYTES })).toBeNull()
    expect(validateAvatarFile({ name: 'photo.HEIC', type: '', size: 100 })).toBeNull()
    expect(validateAvatarFile({ name: 'photo.jpg', type: 'application/octet-stream', size: 100 })).toBeNull()
    expect(validateAvatarFile({ name: 'document.pdf', type: 'application/pdf', size: 100 })).toBe('type')
    expect(validateAvatarFile({ name: 'photo.png', type: 'image/png', size: AVATAR_MAX_BYTES + 1 })).toBe('size')
  })

  it('allows larger source images for client-side avatar editing', () => {
    expect(validateAvatarFile({ name: 'photo.jpg', type: 'image/jpeg', size: AVATAR_MAX_BYTES + 1 }, AVATAR_SOURCE_MAX_BYTES)).toBeNull()
    expect(validateAvatarFile({ name: 'photo.jpg', type: 'image/jpeg', size: AVATAR_SOURCE_MAX_BYTES + 1 }, AVATAR_SOURCE_MAX_BYTES)).toBe('size')
  })
})
