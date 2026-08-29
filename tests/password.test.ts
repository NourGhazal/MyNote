import { describe, expect, it } from 'vitest'
import { validatePasswordChange } from '~/utils/password'

describe('password change validation', () => {
  it('requires the current password, a different six-character password, and confirmation', () => {
    expect(validatePasswordChange('', 'newpass', 'newpass')).toBe('currentRequired')
    expect(validatePasswordChange('current', 'short', 'short')).toBe('newTooShort')
    expect(validatePasswordChange('current', 'current', 'current')).toBe('newUnchanged')
    expect(validatePasswordChange('current', 'newpass', 'different')).toBe('confirmationMismatch')
    expect(validatePasswordChange('current', 'newpass', 'newpass')).toBeNull()
  })
})
