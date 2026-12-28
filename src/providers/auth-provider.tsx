import { onAuthStateChanged, type User } from 'firebase/auth';
import { createContext, use, useEffect, useState, type PropsWithChildren } from 'react';

import { auth } from '@/services/firebase/config';
import { ensureUserProfile, subscribeToUserProfile } from '@/services/users';
import type { UserProfile } from '@/types/models';

interface AuthState {
  /** The Firebase Auth user, or null when signed out. */
  user: User | null;
  /** The user's Firestore profile (users/{uid}). */
  profile: UserProfile | null;
  /** True until the first auth state (and profile, if signed in) has loaded. */
  initializing: boolean;
}

const AuthContext = createContext<AuthState>({ user: null, profile: null, initializing: true });

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (nextUser) => {
      unsubscribeProfile?.();
      setUser(nextUser);

      if (!nextUser) {
        setProfile(null);
        setInitializing(false);
        return;
      }

      let repairTimer: ReturnType<typeof setTimeout> | undefined;
      const stopProfile = subscribeToUserProfile(nextUser.uid, (nextProfile) => {
        clearTimeout(repairTimer);
        if (nextProfile) {
          setProfile(nextProfile);
          setInitializing(false);
          return;
        }
        // No profile yet: sign-up is usually writing it right now. If it still
        // hasn't appeared shortly, create a minimal one so the user isn't stuck.
        repairTimer = setTimeout(() => {
          ensureUserProfile(nextUser.uid, nextUser.displayName).catch(() => setInitializing(false));
        }, 2000);
      });
      unsubscribeProfile = () => {
        clearTimeout(repairTimer);
        stopProfile();
      };
    });

    return () => {
      unsubscribeProfile?.();
      unsubscribeAuth();
    };
  }, []);

  return <AuthContext value={{ user, profile, initializing }}>{children}</AuthContext>;
}

export function useAuth() {
  return use(AuthContext);
}

/**
 * For screens behind the auth guard: returns the profile, which is guaranteed
 * to exist there. Throws if used outside the protected route group.
 */
export function useCurrentUser(): UserProfile {
  const { profile } = useAuth();
  if (!profile) throw new Error('useCurrentUser must be used inside a signed-in route.');
  return profile;
}
