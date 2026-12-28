import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

import { createAuth } from './auth-instance';

/**
 * Firebase web config is read from `EXPO_PUBLIC_*` environment variables
 * (see `.env.example`). These values identify the project and are not secrets:
 * data is protected by `firestore.rules` and `storage.rules`, not by hiding them.
 * Never put real secrets (service-account keys, admin tokens) in EXPO_PUBLIC_ vars;
 * they are inlined into the app bundle.
 */
const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

// Without config, initialize with placeholders so imports don't throw; the root
// layout shows setup instructions instead of the app, so nothing calls Firebase.
const options = isFirebaseConfigured
  ? firebaseConfig
  : { apiKey: 'not-configured', projectId: 'not-configured', appId: 'not-configured' };

// Reuse the existing app during Fast Refresh instead of initializing twice.
export const app = getApps().length ? getApp() : initializeApp(options);
export const auth = createAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
