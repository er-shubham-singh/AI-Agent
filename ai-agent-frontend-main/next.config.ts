import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  async rewrites() {
    // The browser only ever talks to this app. Next forwards /api to the
    // backend, so the session cookie is set on the same host as the app and
    // is always sent — even when the app is reached over the LAN.
    const backend =
      process.env.BACKEND_URL?.replace(/\/+$/, '').replace(/\/api$/, '') ??
      (process.env.NODE_ENV === 'production' ? undefined : 'http://localhost:5000');
    if (!backend) return [];
    return [{ source: '/api/:path*', destination: `${backend}/api/:path*` }];
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
        ],
      },
    ];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
