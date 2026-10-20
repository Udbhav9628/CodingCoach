import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/app/supabase/proxy';
import { PROTECTED_ROUTES, REQUIRE_SIGN_IN } from '@/app/auth';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Refresh session cookies (required by Supabase SSR)
  const { response, user } = await updateSession(request);

  if (pathname === '/') {
    return NextResponse.redirect(new URL('/learn?topicId=order-summary', request.url));
  }

  // Unauthenticated visitor on a protected page. Sign-in is off, so this stays
  // dormant; there is no landing page to send them to.
  if (REQUIRE_SIGN_IN && !user && PROTECTED_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.redirect(new URL('/learn?topicId=order-summary', request.url));
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|ingest|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
