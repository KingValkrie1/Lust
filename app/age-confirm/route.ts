import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const requestUrl = new URL(request.url);
  const forwardedHost = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const forwardedProtocol = request.headers.get('x-forwarded-proto') ?? requestUrl.protocol.slice(0, -1);
  const expectedOrigin = forwardedHost ? `${forwardedProtocol}://${forwardedHost}` : requestUrl.origin;
  if (origin !== expectedOrigin) return new NextResponse('Permintaan ditolak', { status: 403 });
  const form = await request.formData();
  const submittedPath = form.get('returnTo');
  const returnTo = typeof submittedPath === 'string' ? submittedPath : '/';
  const destination = new URL(returnTo, expectedOrigin);
  if (!returnTo.startsWith('/') || returnTo.startsWith('//') || returnTo.includes('\\') || destination.origin !== expectedOrigin || destination.pathname === '/age-gate' || destination.pathname === '/age-confirm') {
    return new NextResponse('Tujuan tidak valid', { status: 400 });
  }
  const response = NextResponse.redirect(destination, 303);
  response.cookies.set('lust-age-confirmed', 'yes', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
