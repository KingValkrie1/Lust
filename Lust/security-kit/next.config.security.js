// Gabungkan ke next.config.js:
//   const { securityHeaders } = require('./next.config.security');
//   module.exports = { async headers() { return [{ source: '/:path*', headers: securityHeaders }]; }, poweredByHeader: false };
// CSP (dengan nonce per-request) dipasang di middleware.ts, bukan di sini.
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-site' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
];
module.exports = { securityHeaders };
