import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

import type { Conversation, Listing, Message, ParticipantInfo, UserProfile } from '@/types/models';
import { cleanText, LIMITS } from '@/utils/validation';

import { db } from './firebase/config';
import { str, strArray, toDate } from './firebase/converters';

const conversationsCol = collection(db, 'conversations');
const messagesCol = (conversationId: string) =>
  collection(db, 'conversations', conversationId, 'messages');

function toConversation(id: string, data: Record<string, unknown>): Conversation {
  return {
    id,
    participants: strArray(data.participants),
    participantInfo: (data.participantInfo ?? {}) as Record<string, ParticipantInfo>,
    listingId: str(data.listingId),
    listingTitle: str(data.listingTitle),
    lastMessage: str(data.lastMessage),
    lastSenderId: str(data.lastSenderId),
    updatedAt: toDate(data.updatedAt),
  };
}

/** One conversation per (listing, pair of neighbors); the id is deterministic so it is never duplicated. */
export function conversationIdFor(listingId: string, uidA: string, uidB: string) {
  return `${listingId}_${[uidA, uidB].sort().join('_')}`;
}

export function subscribeToConversations(uid: string, onChange: (c: Conversation[]) => void) {
  const q = query(
    conversationsCol,
    where('participants', 'array-contains', uid),
    orderBy('updatedAt', 'desc'),
    limit(50),
  );
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => toConversation(d.id, d.data()))),
    () => onChange([]),
  );
}

export function subscribeToConversation(id: string, onChange: (c: Conversation | null) => void) {
  return onSnapshot(
    doc(conversationsCol, id),
    (snap) => onChange(snap.exists() ? toConversation(snap.id, snap.data()) : null),
    () => onChange(null),
  );
}

export function subscribeToMessages(conversationId: string, onChange: (m: Message[]) => void) {
  const q = query(messagesCol(conversationId), orderBy('createdAt', 'asc'), limit(200));
  return onSnapshot(
    q,
    (snap) =>
      onChange(
        snap.docs.map((d) => ({
          id: d.id,
          senderId: str(d.data().senderId),
          text: str(d.data().text),
          createdAt: toDate(d.data().createdAt),
        })),
      ),
    () => onChange([]),
  );
}

/** Opens (creating if needed) the conversation between the viewer and a listing's owner. */
export async function openConversation(me: UserProfile, listing: Listing): Promise<string> {
  const id = conversationIdFor(listing.id, me.id, listing.ownerId);
  const ref = doc(conversationsCol, id);
  const existing = await getDoc(ref);
  if (!existing.exists()) {
    await setDoc(ref, {
      participants: [me.id, listing.ownerId].sort(),
      participantInfo: {
        [me.id]: { name: me.displayName, photoURL: me.photoURL },
        [listing.ownerId]: { name: listing.ownerName, photoURL: listing.ownerPhotoURL },
      },
      listingId: listing.id,
      listingTitle: listing.title,
      lastMessage: '',
      lastSenderId: '',
      updatedAt: serverTimestamp(),
    });
  }
  return id;
}

export async function sendMessage(conversationId: string, senderId: string, rawText: string) {
  const text = cleanText(rawText).slice(0, LIMITS.messageMax);
  if (!text) return;

  const batch = writeBatch(db);
  batch.set(doc(messagesCol(conversationId)), {
    senderId,
    text,
    createdAt: serverTimestamp(),
  });
  batch.update(doc(conversationsCol, conversationId), {
    lastMessage: text.slice(0, 140),
    lastSenderId: senderId,
    updatedAt: serverTimestamp(),
  });
  await batch.commit();
}
