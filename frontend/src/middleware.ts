import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('craftleads_token')?.value;
  const role = request.cookies.get('craftleads_role')?.value;

  const isPublic =
    pathname === '/login' ||
    pathname === '/manifest.json' ||
    pathname.startsWith('/_next') ||
    /\.(?:jpg|jpeg|png|gif|svg|ico|webp)$/i.test(pathname);
  if (isPublic) {
    return NextResponse.next();
  }

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (pathname.startsWith('/admin') && role !== 'admin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
