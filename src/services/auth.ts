import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';

import { auth } from './firebase/config';
import { createUserProfile } from './users';

export async function signIn(email: string, password: string) {
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function signUp(params: {
  name: string;
  email: string;
  password: string;
  neighborhood: string;
}) {
  const { user } = await createUserWithEmailAndPassword(auth, params.email.trim(), params.password);
  await updateProfile(user, { displayName: params.name.trim() });
  await createUserProfile(user.uid, params.name, params.neighborhood);
}

export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOut() {
  await firebaseSignOut(auth);
}
