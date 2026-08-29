export const PASSWORD_MIN_LENGTH = 6

export type PasswordChangeError = 'currentRequired' | 'newTooShort' | 'newUnchanged' | 'confirmationMismatch'

export function validatePasswordChange(currentPassword: string, newPassword: string, confirmation: string): PasswordChangeError | null {
  if (!currentPassword) return 'currentRequired'
  if (newPassword.length < PASSWORD_MIN_LENGTH) return 'newTooShort'
  if (newPassword === currentPassword) return 'newUnchanged'
  if (newPassword !== confirmation) return 'confirmationMismatch'
  return null
}
