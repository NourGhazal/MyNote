export interface SessionStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

const pendingKey = 'mirsal:heart-pending'

export function markHeartPending(store: SessionStore): void {
  store.setItem(pendingKey, '1')
}

export function consumeHeartPending(store: SessionStore): boolean {
  if (store.getItem(pendingKey) !== '1') return false
  store.removeItem(pendingKey)
  return true
}

export function clearHeartSession(store: SessionStore): void {
  store.removeItem(pendingKey)
}
