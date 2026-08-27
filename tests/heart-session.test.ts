import { describe, expect, it } from 'vitest'
import { clearHeartSession, consumeHeartPending, markHeartPending } from '~/utils/heart-session'

function createStore() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key)
  }
}

describe('once-per-login heart animation', () => {
  it('plays once only after an explicit successful login', () => {
    const store = createStore()
    expect(consumeHeartPending(store)).toBe(false)

    markHeartPending(store)
    expect(consumeHeartPending(store)).toBe(true)
    expect(consumeHeartPending(store)).toBe(false)
  })

  it('clears the pending marker on logout', () => {
    const store = createStore()
    markHeartPending(store)
    clearHeartSession(store)
    expect(consumeHeartPending(store)).toBe(false)
  })
})
