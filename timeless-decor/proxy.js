import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

// Guards every /admin page. API routes additionally verify the cookie themselves.
const COOKIE = 'admin_token';

async function isValid(token) {
  if (!token || !process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32) return false;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.AUTH_SECRET));
    return payload.session === true;
  } catch {
    return false;
  }
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const valid = await isValid(request.cookies.get(COOKIE)?.value);
  const isLogin = pathname.startsWith('/admin/login');

  if (isLogin) {
    if (valid) return NextResponse.redirect(new URL('/admin', request.url));
    return NextResponse.next();
  }

  if (!valid) {
    const url = new URL('/admin/login', request.url);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
