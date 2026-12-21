import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-lust-path', `${request.nextUrl.pathname}${request.nextUrl.search}`);
  const confirmed = request.cookies.get('lust-age-confirmed')?.value === 'yes';
  const pathname = request.nextUrl.pathname;
  if (confirmed && pathname === '/age-gate') return NextResponse.redirect(new URL('/', request.url));
  if (!confirmed && pathname !== '/age-gate' && pathname !== '/age-confirm') {
    const gateUrl = request.nextUrl.clone();
    gateUrl.pathname = '/age-gate';
    gateUrl.search = '';
    return NextResponse.rewrite(gateUrl, { request: { headers: requestHeaders } });
  }
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
