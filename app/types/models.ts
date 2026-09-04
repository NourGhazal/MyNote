import type { DocumentSnapshot, Timestamp } from 'firebase/firestore'

export interface UserProfile {
  uid: string
  userName: string
  nickName: string
  feedId: string
  photoURL: string | null
}

export interface MessageRecord {
  id: string
  authorId: string
  text: string
  createdAt: Timestamp | null
  updatedAt: Timestamp | null
  author: UserProfile | null
}

export type MessageCursor = DocumentSnapshot

export interface MessagePage {
  messages: MessageRecord[]
  cursor: MessageCursor | null
  hasMore: boolean
}

export interface CreateMessageInput {
  feedId: string
  authorId: string
  text: string
}

export interface UpdateMessageInput {
  feedId: string
  messageId: string
  text: string
}

export interface AuthState {
  initialized: boolean
  loading: boolean
  userId: string | null
  profile: UserProfile | null
  profileMissing: boolean
  error: string | null
}
