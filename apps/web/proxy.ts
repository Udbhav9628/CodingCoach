import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@coding-coach/data/proxy';
import { HTML_1_PATH } from '@coding-coach/content/routes';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Refresh session cookies (required by Supabase SSR). Every page is open without an account: only the
  // coach's model calls ask for one, where they happen (SignInCard), and /api/ai checks it.
  const { response } = await updateSession(request);

  // Old /login links land on Lesson 1. There is no separate sign-in screen.
  if (pathname === '/login') {
    return NextResponse.redirect(new URL(HTML_1_PATH, request.url));
  }

  return response;
}

// The coach's replies and voice, and the editor's files, skip the session refresh: it is a round trip to Supabase
// on every request. /api/ai reads the session itself, and the browser keeps it fresh before every call.
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|ingest|api/ai|monaco/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
