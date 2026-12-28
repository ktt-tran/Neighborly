import type { FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

/** Web: the default browser persistence (IndexedDB) is already correct. */
export function createAuth(app: FirebaseApp): Auth {
  return getAuth(app);
}
