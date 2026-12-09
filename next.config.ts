import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV === 'development'

const ContentSecurityPolicy = [
  "default-src 'self'",
  // Next.js requires unsafe-inline for its runtime scripts (inline styles/scripts injected by the framework)
  // React dev mode requires unsafe-eval for callstack reconstruction; never used in production
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://vercel.live https://va.vercel-scripts.com`,
  // unsafe-inline also covers the styles UI SDK injects at runtime.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://vercel.com https://vercel.live",
  "font-src 'self' https://vercel.live",
  "frame-src https://vercel.live",
  // Vercel Analytics and Speed Insights report to this origin (/_vercel/...);
  // va.vercel-scripts.com only serves their dev-mode debug scripts.
  "connect-src 'self' https://va.vercel-scripts.com",
  "worker-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  // Modern equivalent of X-Frame-Options; blocks framing by any other origin.
  "frame-ancestors 'self'",
  "form-action 'self'",
].join('; ')

const nextConfig: NextConfig = {
  compiler: {
    // Strip console.log in production; keep console.error for monitoring
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error'] } : false,
  },

  async headers() {
    return [
      // Registry items (public/r/<name>.json, written by `shadcn build`). The
      // shadcn CLI fetches them server-side; the CORS header also lets
      // browser tools (v0, registry indexes) read them.
      {
        source: '/r/(.*)',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy',   value: ContentSecurityPolicy },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
          { key: 'X-Content-Type-Options',    value: 'nosniff' },
          { key: 'X-Frame-Options',           value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy',           value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',        value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default nextConfig
