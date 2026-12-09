import { NextResponse, type NextRequest } from 'next/server';

const AUTH_COOKIE = 'token'; // must match the cookie name Express sets
// Pages a signed-out visitor may open: sign in, sign up, recover a password, the
// public contact form and the legal pages. Everything else needs a session.
const publicPaths = [
  '/product',
  '/how-it-works',
  '/use-cases',
  '/security',
  '/faq',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/mobile-google',
  '/contact',
  '/terms',
  '/privacy',
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = pathname === '/' || publicPaths.some((p) => pathname.startsWith(p));

  if (!request.cookies.has(AUTH_COOKIE) && !isPublic) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
