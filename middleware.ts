import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, authConfig, verifySessionToken } from '@/lib/session';

// Protects every page and API route. Fails closed in production when
// APP_LOGIN_PASSWORD / SESSION_SECRET are not configured.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === '/login' || pathname === '/api/login') return NextResponse.next();

  const cfg = authConfig();
  if (!cfg.configured) {
    if (process.env.NODE_ENV !== 'production') return NextResponse.next();
    return new NextResponse(
      'Login is not configured. Set APP_LOGIN_PASSWORD and SESSION_SECRET (16+ characters) and restart.',
      { status: 503 }
    );
  }

  if (await verifySessionToken(cfg.secret, req.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
