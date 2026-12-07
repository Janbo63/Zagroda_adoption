import createMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const ADMIN_LOCALE_REGEX = /^\/(pl|en|de|cs|nl)\/admin(\/|$)/i;
const ADMIN_COOKIE_NAME = 'zagroda_admin_session';

// Function to check if the request is from Facebook's crawler
function isFacebookCrawler(userAgent: string) {
  return userAgent.includes('facebookexternalhit') ||
    userAgent.includes('Facebot');
}

function isProtectedAdminOrHtml(pathname: string): boolean {
  return (
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    ADMIN_LOCALE_REGEX.test(pathname) ||
    pathname.toLowerCase().endsWith('.html')
  );
}

function isAuthorizedAdminRequest(request: NextRequest): boolean {
  const expected = process.env.ADMIN_ACCESS_TOKEN;
  if (!expected) return false;
  const headerToken = request.headers.get('x-admin-secret');
  const cookieToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return headerToken === expected || cookieToken === expected;
}

function applyAdminSecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.headers.set('Cache-Control', 'private, no-store');
  return res;
}

const intlMiddleware = createMiddleware({
  locales: ['pl', 'en', 'de', 'cs', 'nl'],
  defaultLocale: 'pl',
  localeDetection: false
});

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isProtectedAdminOrHtml(pathname)) {
    if (!isAuthorizedAdminRequest(request)) {
      return applyAdminSecurityHeaders(
        new NextResponse('Forbidden', { status: 403 })
      );
    }

    if (pathname.toLowerCase().endsWith('.html')) {
      return applyAdminSecurityHeaders(NextResponse.next());
    }

    const intlResponse = intlMiddleware(request);
    return applyAdminSecurityHeaders(intlResponse);
  }

  // Don't redirect API requests or messenger-webhook
  if (
    pathname.startsWith('/api') ||
    pathname === '/messenger-webhook'
  ) {
    return NextResponse.next();
  }

  const userAgent = request.headers.get('user-agent') || '';

  // If it's Facebook's crawler and requesting the root URL, serve the Polish version directly
  if (isFacebookCrawler(userAgent) && pathname === '/') {
    return NextResponse.rewrite(new URL('/pl', request.url));
  }

  // For all other requests, use the regular intl middleware
  return intlMiddleware(request);
}

export const config = {
  matcher: [
    '/((?!api|_next|_vercel|messenger-webhook|.*\\..*).*)',
    '/:path*.html',
  ]
};
