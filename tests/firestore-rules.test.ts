// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment
} from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, documentId, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore'
import { deleteObject, getBytes, listAll, ref, uploadBytes } from 'firebase/storage'
import { afterAll, beforeAll, describe, it } from 'vitest'

const emulator = process.env.FIRESTORE_EMULATOR_HOST
const storageEmulator = process.env.FIREBASE_STORAGE_EMULATOR_HOST
const describeWithEmulator = emulator && storageEmulator ? describe : describe.skip
let environment: RulesTestEnvironment

describeWithEmulator('Firebase security rules', () => {
  beforeAll(async () => {
    const [host = '127.0.0.1', port = '8080'] = emulator?.split(':') ?? []
    const [storageHost = '127.0.0.1', storagePort = '9199'] = storageEmulator?.split(':') ?? []
    environment = await initializeTestEnvironment({
      projectId: 'demo-mirsal-rules-test',
      firestore: {
        host,
        port: Number(port),
        rules: readFileSync(resolve(process.cwd(), 'firestore.rules'), 'utf8')
      },
      storage: {
        host: storageHost,
        port: Number(storagePort),
        rules: readFileSync(resolve(process.cwd(), 'storage.rules'), 'utf8')
      }
    })

    await environment.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore()
      await setDoc(doc(db, 'Users/alice'), { userName: 'Alice', nickName: 'Alice', feedId: 'alice-and-bob' })
      await setDoc(doc(db, 'Users/bob'), { userName: 'Bob', nickName: 'Bob', feedId: 'alice-and-bob' })
      await setDoc(doc(db, 'Users/charlie'), { userName: 'Charlie', nickName: 'Charlie', feedId: 'another-feed' })
      await setDoc(doc(db, 'Feeds/alice-and-bob/Messages/private'), {
        authorId: 'alice', text: 'Private', createdAt: serverTimestamp(), updatedAt: null
      })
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
    await assertSucceeds(getDoc(doc(alice, 'Users/bob')))
    await assertFails(getDoc(doc(alice, 'Users/charlie')))
    await assertFails(getDocs(collection(alice, 'Users')))
    await assertFails(getDocs(query(collection(alice, 'Users'), where('feedId', '==', 'another-feed'))))
    await assertSucceeds(getDocs(query(collection(alice, 'Users'),
      where('feedId', '==', 'alice-and-bob'), where(documentId(), 'in', ['alice', 'bob']))))
  })

  it('rejects unauthenticated, unprovisioned, and cross-feed message access', async () => {
    for (const context of [environment.unauthenticatedContext(), environment.authenticatedContext('nobody'), environment.authenticatedContext('charlie')]) {
      const db = context.firestore()
      const reference = doc(db, 'Feeds/alice-and-bob/Messages/private')
      await assertFails(getDoc(reference))
      await assertFails(getDocs(collection(db, 'Feeds/alice-and-bob/Messages')))
      await assertFails(setDoc(doc(db, 'Feeds/alice-and-bob/Messages/unauthorized'), {
        authorId: 'charlie', text: 'Intrusion', createdAt: serverTimestamp(), updatedAt: null
      }))
      await assertFails(updateDoc(reference, { text: 'Intrusion', updatedAt: serverTimestamp() }))
      await assertFails(deleteDoc(reference))
      await assertFails(setDoc(doc(db, 'Users/nobody'), { userName: 'Intruder', feedId: 'alice-and-bob' }))
    }
    const alice = environment.authenticatedContext('alice').firestore()
    await assertSucceeds(getDoc(doc(alice, 'Feeds/alice-and-bob/Messages/private')))
    await assertFails(updateDoc(doc(alice, 'Users/alice'), { feedId: 'another-feed' }))
    await assertFails(deleteDoc(doc(alice, 'Users/alice')))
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

  it('restricts avatar downloads to provisioned users in the same feed', async () => {
    const alice = environment.authenticatedContext('alice').storage()
    const avatar = ref(alice, 'users/avatars/alice')
    await assertSucceeds(uploadBytes(avatar, new Uint8Array([1, 2, 3]), { contentType: 'image/png' }))
    await assertSucceeds(getBytes(avatar))
    await assertSucceeds(getBytes(ref(environment.authenticatedContext('bob').storage(), avatar.fullPath)))
    await assertFails(listAll(ref(alice, 'users/avatars')))

    for (const context of [environment.unauthenticatedContext(), environment.authenticatedContext('nobody'), environment.authenticatedContext('charlie')]) {
      await assertFails(getBytes(ref(context.storage(), avatar.fullPath)))
      await assertFails(uploadBytes(ref(context.storage(), avatar.fullPath), new Uint8Array([1]), { contentType: 'image/png' }))
    }
    await assertFails(uploadBytes(ref(environment.authenticatedContext('nobody').storage(), 'users/avatars/nobody'), new Uint8Array([1]), { contentType: 'image/png' }))
    await assertFails(uploadBytes(ref(environment.authenticatedContext('bob').storage(), avatar.fullPath), new Uint8Array([1]), { contentType: 'image/png' }))
    await assertFails(uploadBytes(avatar, new Uint8Array([1]), { contentType: 'text/html' }))
    await assertFails(uploadBytes(avatar, new Uint8Array(5 * 1024 * 1024 + 1), { contentType: 'image/png' }))
    await assertFails(deleteObject(avatar))
  })
})
