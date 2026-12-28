import {
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';

import type { UserProfile } from '@/types/models';
import { cleanText, LIMITS } from '@/utils/validation';

import { db } from './firebase/config';
import { str, strArray, toDate } from './firebase/converters';
import { uploadImage } from './storage';

const userRef = (uid: string) => doc(db, 'users', uid);

function toProfile(id: string, data: Record<string, unknown>): UserProfile {
  return {
    id,
    displayName: str(data.displayName, 'Neighbor'),
    bio: str(data.bio),
    neighborhood: str(data.neighborhood),
    photoURL: typeof data.photoURL === 'string' ? data.photoURL : null,
    interests: strArray(data.interests),
    createdAt: toDate(data.createdAt),
  };
}

/**
 * Writes the profile right after sign-up. Uses a transaction because the auth
 * listener may already have created a placeholder (see ensureUserProfile).
 */
export async function createUserProfile(uid: string, displayName: string, neighborhood: string) {
  const fields = {
    displayName: cleanText(displayName).slice(0, LIMITS.nameMax),
    neighborhood: cleanText(neighborhood).slice(0, LIMITS.neighborhoodMax),
  };
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(userRef(uid));
    if (snap.exists()) {
      tx.update(userRef(uid), fields);
    } else {
      tx.set(userRef(uid), {
        ...fields,
        bio: '',
        photoURL: null,
        interests: [],
        createdAt: serverTimestamp(),
      });
    }
  });
}

/**
 * Creates a minimal profile if none exists (e.g. an account created before
 * profiles existed). Both this and createUserProfile run as transactions, so
 * they can race safely: sign-up's name and neighborhood always end up saved.
 */
export async function ensureUserProfile(uid: string, displayName: string | null) {
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(userRef(uid));
    if (snap.exists()) return;
    tx.set(userRef(uid), {
      displayName: cleanText(displayName ?? 'Neighbor').slice(0, LIMITS.nameMax) || 'Neighbor',
      neighborhood: '',
      bio: '',
      photoURL: null,
      interests: [],
      createdAt: serverTimestamp(),
    });
  });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(userRef(uid));
  return snap.exists() ? toProfile(snap.id, snap.data()) : null;
}

export function subscribeToUserProfile(
  uid: string,
  onChange: (profile: UserProfile | null) => void,
) {
  return onSnapshot(
    userRef(uid),
    (snap) => onChange(snap.exists() ? toProfile(snap.id, snap.data()) : null),
    () => onChange(null),
  );
}

export interface ProfileUpdate {
  displayName: string;
  bio: string;
  neighborhood: string;
  interests: string[];
  /** A local image URI to upload, if the user picked a new photo. */
  newPhotoUri?: string | null;
}

export async function updateUserProfile(uid: string, update: ProfileUpdate) {
  let photoURL: string | undefined;
  if (update.newPhotoUri) {
    ({ url: photoURL } = await uploadImage(update.newPhotoUri, `users/${uid}/avatar.jpg`));
  }

  await updateDoc(userRef(uid), {
    displayName: cleanText(update.displayName).slice(0, LIMITS.nameMax),
    bio: cleanText(update.bio).slice(0, LIMITS.bioMax),
    neighborhood: cleanText(update.neighborhood).slice(0, LIMITS.neighborhoodMax),
    interests: update.interests.slice(0, 10),
    ...(photoURL ? { photoURL } : {}),
  });
}
