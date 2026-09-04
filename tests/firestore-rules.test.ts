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
      await setDoc(doc(db, 'Users/alice'), { userName: 'Alice', nickName: 'Alice', feedId: 'alice-and-bob' })
      await setDoc(doc(db, 'Users/bob'), { userName: 'Bob', nickName: 'Bob', feedId: 'alice-and-bob' })
      await setDoc(doc(db, 'Users/charlie'), { userName: 'Charlie', nickName: 'Charlie', feedId: 'another-feed' })
    })
  })

  afterAll(async () => {
    await environment?.cleanup()
  })

  it('allows users to check their own profile and requires a profile for other reads', async () => {
    const anonymous = environment.unauthenticatedContext().firestore()
    const missingProfile = environment.authenticatedContext('nobody').firestore()
    const alice = environment.authenticatedContext('alice').firestore()

    await assertFails(getDoc(doc(anonymous, 'Users/alice')))
    await assertSucceeds(getDoc(doc(missingProfile, 'Users/nobody')))
    await assertFails(getDoc(doc(missingProfile, 'Users/alice')))
    await assertSucceeds(getDoc(doc(alice, 'Users/alice')))
  })

  it('allows users to update only their own photo URL', async () => {
    const alice = environment.authenticatedContext('alice').firestore()
    const bob = environment.authenticatedContext('bob').firestore()

    await assertSucceeds(updateDoc(doc(alice, 'Users/alice'), { photoURL: 'https://example.com/alice.jpg' }))
    await assertFails(updateDoc(doc(alice, 'Users/alice'), { userName: 'Someone else' }))
    await assertFails(updateDoc(doc(bob, 'Users/alice'), { photoURL: 'https://example.com/bob.jpg' }))
  })

  it('allows only a partner in the same feed to change a nickname', async () => {
    const alice = environment.authenticatedContext('alice').firestore()

    await assertSucceeds(updateDoc(doc(alice, 'Users/bob'), { nickName: 'My Love' }))
    await assertFails(updateDoc(doc(alice, 'Users/alice'), { nickName: 'Me' }))
    await assertFails(updateDoc(doc(alice, 'Users/charlie'), { nickName: 'Not my partner' }))
    await assertFails(updateDoc(doc(alice, 'Users/bob'), { nickName: '' }))
    await assertFails(updateDoc(doc(alice, 'Users/bob'), { nickName: 'a'.repeat(51) }))
  })

  it('accepts only valid messages in the feed assigned to the caller', async () => {
    const alice = environment.authenticatedContext('alice').firestore()
    const valid = {
      authorId: 'alice',
      text: 'A note',
      createdAt: serverTimestamp(),
      updatedAt: null
    }

    await assertSucceeds(setDoc(doc(alice, 'Feeds/alice-and-bob/Messages/valid'), valid))
    await assertFails(setDoc(doc(alice, 'Feeds/alice-and-bob/Messages/forged'), { ...valid, authorId: 'bob' }))
    await assertFails(setDoc(doc(alice, 'Feeds/private/Messages/wrong-feed'), valid))
    await assertFails(setDoc(doc(alice, 'Feeds/alice-and-bob/Messages/empty'), { ...valid, text: '' }))
    await assertFails(setDoc(doc(alice, 'Feeds/alice-and-bob/Messages/oversized'), { ...valid, text: 'a'.repeat(2001) }))
  })

  it('allows only the author to edit or delete and protects immutable fields', async () => {
    const alice = environment.authenticatedContext('alice').firestore()
    const bob = environment.authenticatedContext('bob').firestore()
    const reference = doc(alice, 'Feeds/alice-and-bob/Messages/valid')

    await assertSucceeds(updateDoc(reference, { text: 'Updated', updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(bob, 'Feeds/alice-and-bob/Messages/valid'), { text: 'Stolen', updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(reference, { authorId: 'bob', updatedAt: serverTimestamp() }))
    await assertFails(deleteDoc(doc(bob, 'Feeds/alice-and-bob/Messages/valid')))
    await assertSucceeds(deleteDoc(reference))
  })
})
