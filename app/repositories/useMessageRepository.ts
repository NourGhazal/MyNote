import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  where
} from 'firebase/firestore'
import type { DocumentData, DocumentSnapshot, QueryDocumentSnapshot, Timestamp } from 'firebase/firestore'
import type {
  CreateMessageInput,
  MessageCursor,
  MessagePage,
  MessageRecord,
  UpdateMessageInput,
  UserProfile
} from '~/types/models'
import { hasUsableProfile } from '~/utils/profile'

const PAGE_SIZE = 20

function timestampOrNull(value: unknown): Timestamp | null {
  return value && typeof value === 'object' && 'toDate' in value ? value as Timestamp : null
}

function mapMessage(snapshot: QueryDocumentSnapshot<DocumentData> | DocumentSnapshot<DocumentData>): MessageRecord {
  const data = snapshot.data()
  if (!data) throw new Error(`Message ${snapshot.id} has no data`)
  if (typeof data.authorId !== 'string' || typeof data.text !== 'string') {
    throw new Error(`Message ${snapshot.id} has an invalid shape`)
  }

  return {
    id: snapshot.id,
    authorId: data.authorId,
    text: data.text,
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt),
    author: null
  }
}

export function useMessageRepository() {
  const { $firebase } = useNuxtApp()

  function requireDatabase() {
    if (!$firebase.db) throw new Error($firebase.configurationError ?? 'Firestore is unavailable')
    return $firebase.db
  }

  function messageCollection(feedId: string) {
    return collection(requireDatabase(), 'Feeds', feedId, 'Messages')
  }

  async function hydrateAuthors(feedId: string, messages: MessageRecord[]): Promise<MessageRecord[]> {
    const db = requireDatabase()
    const ids = [...new Set(messages.map(message => message.authorId))]
    const profiles = new Map<string, UserProfile>()

    for (let offset = 0; offset < ids.length; offset += 30) {
      const chunk = ids.slice(offset, offset + 30)
      if (chunk.length === 0) continue
      const snapshots = await getDocs(query(collection(db, 'Users'), where('feedId', '==', feedId), where(documentId(), 'in', chunk)))
      snapshots.forEach((snapshot) => {
        const data = snapshot.data()
        if (hasUsableProfile(data)) {
          profiles.set(snapshot.id, {
            uid: snapshot.id,
            userName: data.userName.trim(),
            nickName: data.nickName?.trim() || data.userName.trim(),
            feedId: data.feedId.trim(),
            photoURL: data.photoURL?.trim() || null
          })
        }
      })
    }

    return messages.map(message => ({ ...message, author: profiles.get(message.authorId) ?? null }))
  }

  async function fetchPage(feedId: string, cursor: MessageCursor | null = null): Promise<MessagePage> {
    const baseConstraints = [orderBy('createdAt', 'desc')]
    const pageQuery = cursor
      ? query(messageCollection(feedId), ...baseConstraints, startAfter(cursor), limit(PAGE_SIZE))
      : query(messageCollection(feedId), ...baseConstraints, limit(PAGE_SIZE))
    const snapshot = await getDocs(pageQuery)
    const messages = await hydrateAuthors(feedId, snapshot.docs.map(mapMessage))

    return {
      messages,
      cursor: snapshot.docs.at(-1) ?? null,
      hasMore: snapshot.size === PAGE_SIZE
    }
  }

  async function createMessage(input: CreateMessageInput): Promise<string> {
    const reference = await addDoc(messageCollection(input.feedId), {
      authorId: input.authorId,
      text: input.text,
      createdAt: serverTimestamp(),
      updatedAt: null
    })
    return reference.id
  }

  async function updateMessage(input: UpdateMessageInput): Promise<MessageRecord> {
    const reference = doc(messageCollection(input.feedId), input.messageId)
    await updateDoc(reference, { text: input.text, updatedAt: serverTimestamp() })
    const snapshot = await getDoc(reference)
    const [message] = await hydrateAuthors(input.feedId, [mapMessage(snapshot)])
    if (!message) throw new Error('Updated message could not be loaded')
    return message
  }

  async function deleteMessage(feedId: string, messageId: string): Promise<void> {
    await deleteDoc(doc(messageCollection(feedId), messageId))
  }

  return { fetchPage, createMessage, updateMessage, deleteMessage }
}

export { PAGE_SIZE }
