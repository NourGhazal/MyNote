import { describe, expect, it } from 'vitest'
import { decideAuthRoute } from '~/utils/auth-routing'
import { hasUsableProfile } from '~/utils/profile'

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
    expect(hasUsableProfile({ displayName: '   ' })).toBe(false)
    expect(hasUsableProfile({ displayName: 'Fatma', photoURL: 42 })).toBe(false)
    expect(hasUsableProfile({ displayName: 'Fatma', photoURL: null })).toBe(true)
  })
})
