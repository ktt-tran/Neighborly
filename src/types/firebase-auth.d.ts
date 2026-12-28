import type { Persistence } from 'firebase/auth';

/**
 * `getReactNativePersistence` ships in Firebase's React Native build (which
 * Metro picks automatically) but is missing from the package's default type
 * entry. This declaration makes it visible to TypeScript.
 */
declare module 'firebase/auth' {
  interface ReactNativeAsyncStorage {
    setItem(key: string, value: string): Promise<void>;
    getItem(key: string): Promise<string | null>;
    removeItem(key: string): Promise<void>;
  }
  export function getReactNativePersistence(storage: ReactNativeAsyncStorage): Persistence;
}
