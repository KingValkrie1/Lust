const { securityHeaders } = require('./security-kit/next.config.security');

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  outputFileTracingRoot: process.cwd(),
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        ...securityHeaders,
        { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
      ],
    }];
  },
};

module.exports = nextConfig;
