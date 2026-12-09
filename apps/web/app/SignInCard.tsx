'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  finishSignIn,
  signInRequested,
  signInWithGoogle,
  subscribeToSignInRequest,
} from '@coding-coach/data';
import { buttonClass, EASE, GraduationCapIcon } from '@coding-coach/ui';
import { GOOGLE_BUTTON_WIDTH, GOOGLE_CLIENT_ID, GOOGLE_SCRIPT_URL } from '@/app/constants';

/** The part of Google Identity Services this card uses. */
interface GoogleId {
  initialize(config: {
    client_id: string;
    callback: (response: { credential: string }) => void;
    nonce: string;
    use_fedcm_for_prompt: boolean;
    itp_support: boolean;
    cancel_on_tap_outside: boolean;
    context: 'signin';
  }): void;
  renderButton(
    parent: HTMLElement,
    options: {
      type: 'standard';
      theme: 'outline';
      size: 'large';
      shape: 'rectangular';
      text: 'continue_with';
      logo_alignment: 'center';
      width: number;
    },
  ): void;
  prompt(): void;
  cancel(): void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

let googleScript: Promise<GoogleId | null> | null = null;

/** Loads Google's sign-in script the first time something asks, not on every page. */
function loadGoogle(): Promise<GoogleId | null> {
  googleScript ??= new Promise((resolve) => {
    if (window.google) return resolve(window.google.accounts.id);
    const script = document.createElement('script');
    script.src = GOOGLE_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(window.google?.accounts.id ?? null);
    script.onerror = () => {
      // Let a later ask try again: a blocked or dropped load shouldn't stick for the page's life.
      googleScript = null;
      resolve(null);
    };
    document.head.appendChild(script);
  });
  return googleScript;
}

/** Google gets the nonce's hash; Supabase gets the raw value and checks it against the token. */
async function makeNonce(): Promise<{ raw: string; hashed: string }> {
  const raw = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  const hashed = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join(
    '',
  );
  return { raw, hashed };
}

/**
 * Asks the learner to sign in, right where they are, the moment something needs the model: a question,
 * a Submit, a question in the course intro. Nothing else needs an account. Google One Tap opens with it,
 * and the card's own Google button is there for when One Tap is closed or cooling down. Once they are
 * in, what they asked for carries on by itself.
 */
export function SignInCard() {
  const open = useSyncExternalStore(subscribeToSignInRequest, signInRequested, () => false);

  return <AnimatePresence>{open && <SignInDialog key="sign-in" />}</AnimatePresence>;
}

type Status = 'loading' | 'ready' | 'signing-in' | 'failed' | 'unavailable' | 'not-set-up';

const MESSAGES: Partial<Record<Status, string>> = {
  'signing-in': 'Signing you in…',
  failed: "That didn't work. Try again.",
  unavailable: "Google sign-in didn't load. Check your connection, then try again.",
  // Only a missing setting gets here, never the learner's connection: say which one to a developer.
  'not-set-up':
    process.env.NODE_ENV === 'development'
      ? 'Sign-in is not set up: add NEXT_PUBLIC_GOOGLE_CLIENT_ID to .env.local and restart the dev server.'
      : "Sign-in isn't available right now. Try again later.",
};

function SignInDialog() {
  const buttonRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>(GOOGLE_CLIENT_ID ? 'loading' : 'not-set-up');

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    let live = true;
    let google: GoogleId | null = null;
    void (async () => {
      const [id, nonce] = await Promise.all([loadGoogle(), makeNonce()]);
      if (!live) return;
      if (!id || !buttonRef.current) {
        setStatus('unavailable');
        return;
      }
      google = id;
      id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        nonce: nonce.hashed,
        use_fedcm_for_prompt: true,
        itp_support: true,
        cancel_on_tap_outside: false,
        context: 'signin',
        callback: async ({ credential }) => {
          setStatus('signing-in');
          const ok = await signInWithGoogle(credential, nonce.raw);
          if (!live) return;
          if (ok) finishSignIn(true);
          else setStatus('failed');
        },
      });
      id.renderButton(buttonRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        shape: 'rectangular',
        text: 'continue_with',
        logo_alignment: 'center',
        width: GOOGLE_BUTTON_WIDTH,
      });
      id.prompt();
      setStatus('ready');
    })();
    return () => {
      live = false;
      google?.cancel();
    };
  }, []);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finishSignIn(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const message = MESSAGES[status];

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-code-bg/60 px-6 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: EASE }}
      onClick={(e) => {
        if (e.target === e.currentTarget) finishSignIn(false);
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sign-in-title"
        aria-describedby="sign-in-body"
        tabIndex={-1}
        className="flex w-full max-w-sm flex-col gap-6 rounded-modal bg-paper p-8 shadow-panel outline-none"
        initial={{ opacity: 0, y: 8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: 0.2, ease: EASE }}
      >
        <div className="flex flex-col gap-3">
          <span
            aria-hidden
            className="grid size-8 place-items-center rounded-full bg-ink text-paper"
          >
            <GraduationCapIcon className="size-4" />
          </span>
          <h2 id="sign-in-title" className="text-card font-bold text-ink">
            Sign in to talk to the coach
          </h2>
          <p id="sign-in-body" className="text-small text-secondary">
            The coach reads your code and answers you. For that, you need to sign in. It is one tap
            with Google, and then the coach carries on.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          {/* Google draws its own button here; the height is held so the card doesn't jump when it does. */}
          <div
            ref={buttonRef}
            className={`flex h-10 items-center justify-center transition-opacity duration-200 ${status === 'ready' || status === 'failed' ? 'opacity-100' : 'opacity-0'}`}
          />
          <p role="status" className="min-h-5 text-center text-caption text-secondary">
            {message}
          </p>
        </div>
        <button
          type="button"
          onClick={() => finishSignIn(false)}
          className={`${buttonClass('quiet')} self-center text-small text-secondary`}
        >
          Not now
        </button>
      </motion.div>
    </motion.div>
  );
}
