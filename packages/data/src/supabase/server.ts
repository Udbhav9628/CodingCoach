import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './config';

/** The signed-in user's id from the request's session cookies, or null. For route handlers. */
export async function signedInUserId(): Promise<string | null> {
  try {
    const store = await cookies();
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll: () => store.getAll(),
        // A refreshed session goes back in the response's cookies, so the browser holds the new tokens
        // and never reuses the old refresh token.
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => store.set(name, value, options));
        },
      },
    });
    // getClaims verifies the token's signature; getSession alone would trust whatever the cookie says.
    const { data, error } = await supabase.auth.getClaims();
    if (error || !data) return null;
    return data.claims.sub ?? null;
  } catch (error) {
    console.error('[auth] Reading the session failed:', error);
    return null;
  }
}
