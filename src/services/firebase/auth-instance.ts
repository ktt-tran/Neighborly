import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import type { FirebaseApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth, type Auth } from 'firebase/auth';

/** Native: keep users signed in across app restarts with AsyncStorage. */
export function createAuth(app: FirebaseApp): Auth {
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(ReactNativeAsyncStorage) });
  } catch {
    // initializeAuth throws if called twice (e.g. Fast Refresh); reuse the instance.
    return getAuth(app);
  }
}
