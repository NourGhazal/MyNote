// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment
} from '@firebase/rules-unit-testing'
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { afterAll, beforeAll, describe, it } from 'vitest'

const emulator = process.env.FIRESTORE_EMULATOR_HOST
const describeWithEmulator = emulator ? describe : describe.skip
let environment: RulesTestEnvironment

describeWithEmulator('Firestore security rules', () => {
  beforeAll(async () => {
    const [host = '127.0.0.1', port = '8080'] = emulator?.split(':') ?? []
    environment = await initializeTestEnvironment({
      projectId: 'mirsal-rules-test',
      firestore: {
        host,
        port: Number(port),
        rules: readFileSync(resolve(process.cwd(), 'firestore.rules'), 'utf8')
      }
    })

    await environment.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore()
      await setDoc(doc(db, 'users/alice'), { displayName: 'Alice' })
      await setDoc(doc(db, 'users/bob'), { displayName: 'Bob' })
    })
  })

  afterAll(async () => {
    await environment?.cleanup()
  })

  it('requires authentication and a valid profile for reads', async () => {
    const anonymous = environment.unauthenticatedContext().firestore()
    const missingProfile = environment.authenticatedContext('nobody').firestore()
    const alice = environment.authenticatedContext('alice').firestore()

    await assertFails(getDoc(doc(anonymous, 'users/alice')))
    await assertFails(getDoc(doc(missingProfile, 'users/alice')))
    await assertSucceeds(getDoc(doc(alice, 'users/alice')))
  })

  it('accepts only valid shared-feed messages authored by the caller', async () => {
    const alice = environment.authenticatedContext('alice').firestore()
    const valid = {
      feedId: 'shared',
      authorId: 'alice',
      text: 'A note',
      createdAt: serverTimestamp(),
      updatedAt: null
    }

    await assertSucceeds(setDoc(doc(alice, 'messages/valid'), valid))
    await assertFails(setDoc(doc(alice, 'messages/forged'), { ...valid, authorId: 'bob' }))
    await assertFails(setDoc(doc(alice, 'messages/wrong-feed'), { ...valid, feedId: 'private' }))
    await assertFails(setDoc(doc(alice, 'messages/empty'), { ...valid, text: '' }))
    await assertFails(setDoc(doc(alice, 'messages/oversized'), { ...valid, text: 'a'.repeat(2001) }))
  })

  it('allows only the author to edit or delete and protects immutable fields', async () => {
    const alice = environment.authenticatedContext('alice').firestore()
    const bob = environment.authenticatedContext('bob').firestore()
    const reference = doc(alice, 'messages/valid')

    await assertSucceeds(updateDoc(reference, { text: 'Updated', updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(bob, 'messages/valid'), { text: 'Stolen', updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(reference, { feedId: 'private', updatedAt: serverTimestamp() }))
    await assertFails(deleteDoc(doc(bob, 'messages/valid')))
    await assertSucceeds(deleteDoc(reference))
  })
})
