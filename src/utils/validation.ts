/**
 * Client-side validation. These limits mirror `firestore.rules`, which is
 * what actually enforces them — client checks are only for good UX.
 */

export const LIMITS = {
  titleMax: 60,
  descriptionMax: 1000,
  bioMax: 280,
  nameMax: 50,
  neighborhoodMax: 60,
  messageMax: 2000,
  priceMin: 1,
  priceMax: 500,
  passwordMin: 8,
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

/** Trims and collapses whitespace runs; strips control characters. */
export function cleanText(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

export function parsePrice(value: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) return null;
  const n = Number(value);
  return n >= LIMITS.priceMin && n <= LIMITS.priceMax ? n : null;
}

/** Translates Firebase Auth error codes into plain-language messages. */
export function authErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-email':
      return 'That email address doesn’t look right.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is incorrect.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in.';
    case 'auth/weak-password':
      return `Use at least ${LIMITS.passwordMin} characters for your password.`;
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a few minutes, then try again.';
    case 'auth/network-request-failed':
      return 'No connection. Check your internet and try again.';
    default:
      return 'Something went wrong. Try again.';
  }
}
