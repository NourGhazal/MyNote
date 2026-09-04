import { describe, expect, it } from 'vitest'
import { decideAuthRoute } from '~/utils/auth-routing'
import { AVATAR_MAX_BYTES, AVATAR_SOURCE_MAX_BYTES, hasUsableProfile, validateAvatarFile } from '~/utils/profile'

describe('authentication route decisions', () => {
  it('protects every route except login', () => {
    expect(decideAuthRoute('/', null)).toBe('login')
    expect(decideAuthRoute('/anything', null)).toBe('login')
    expect(decideAuthRoute('/login', null)).toBe('allow')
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

  it('accepts only supported avatar images up to 5 MB', () => {
    expect(validateAvatarFile({ type: 'image/jpeg', size: AVATAR_MAX_BYTES })).toBeNull()
    expect(validateAvatarFile({ type: 'image/svg+xml', size: 100 })).toBe('type')
    expect(validateAvatarFile({ type: 'image/png', size: AVATAR_MAX_BYTES + 1 })).toBe('size')
  })

  it('allows larger source images for client-side avatar editing', () => {
    expect(validateAvatarFile({ type: 'image/jpeg', size: AVATAR_MAX_BYTES + 1 }, AVATAR_SOURCE_MAX_BYTES)).toBeNull()
    expect(validateAvatarFile({ type: 'image/jpeg', size: AVATAR_SOURCE_MAX_BYTES + 1 }, AVATAR_SOURCE_MAX_BYTES)).toBe('size')
  })
})
