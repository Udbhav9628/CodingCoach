import { createClient } from './supabase/client';

const supabase = createClient();

// Everything is open without an account; only what calls the model asks for one. The ask is a single
// promise, so a second call while the card is up waits on the same answer instead of opening another.
let request: Promise<boolean> | null = null;
let settle: ((signedIn: boolean) => void) | null = null;
const listeners = new Set<() => void>();

function changed() {
  listeners.forEach((listener) => listener());
}

async function hasSession(): Promise<boolean> {
  try {
    // getSession also refreshes an expired token, so the cookies the server reads next are current.
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return !!session;
  } catch {
    return false;
  }
}

/** Resolves true once the learner is signed in, asking them first if they are not; false if they
 *  closed the ask. Call it right before anything that calls the model. */
export async function ensureSignedIn(): Promise<boolean> {
  if (!request && (await hasSession())) return true;
  if (!request) {
    request = new Promise<boolean>((resolve) => {
      settle = resolve;
    });
    changed();
  }
  return request;
}

/** Whether something is waiting on the learner to sign in: the sign-in card shows while it is. */
export function signInRequested(): boolean {
  return request !== null;
}

export function subscribeToSignInRequest(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Ends the ask: what was waiting carries on if they signed in, and stops if they closed it. */
export function finishSignIn(signedIn: boolean) {
  settle?.(signedIn);
  request = null;
  settle = null;
  changed();
}

/** Signs in with the ID token Google One Tap (or its button) returned. `nonce` is the raw value whose
 *  hash was given to Google. */
export async function signInWithGoogle(idToken: string, nonce: string): Promise<boolean> {
  try {
    const { error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: idToken,
      nonce,
    });
    if (error) {
      console.error('Google sign-in failed:', error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.error('Google sign-in failed:', error);
    return false;
  }
}

/** Calls back with the signed-in user's id, or null, now and on every change. */
export function onUserChange(callback: (userId: string | null) => void): () => void {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => callback(session?.user.id ?? null));
  return () => subscription.unsubscribe();
}
