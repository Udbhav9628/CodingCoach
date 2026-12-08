import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@coding-coach/data/proxy';
import { HTML_1_PATH } from '@coding-coach/content/routes';
import { PROTECTED_ROUTES, REQUIRE_SIGN_IN } from '@/app/auth';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Refresh session cookies (required by Supabase SSR)
  const { response, user } = await updateSession(request);

  // Old /login links land on Lesson 1. There is no separate sign-in screen.
  if (pathname === '/login') {
    return NextResponse.redirect(new URL(HTML_1_PATH, request.url));
  }

  if (REQUIRE_SIGN_IN && !user && PROTECTED_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.redirect(new URL(HTML_1_PATH, request.url));
  }

  return response;
}

// The coach's replies and voice, and the editor's files, skip the session refresh: it is a round trip to Supabase on every request,
// and they need no session.
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|ingest|api/ai|monaco/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
