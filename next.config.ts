import type { NextConfig } from 'next'
import { DOCS_REDIRECTS } from './src/constants/docs'
import { SWIFT_REDIRECTS } from './src/constants/swift'

const isDev = process.env.NODE_ENV === 'development'

// Who may frame the demos in src/app/embed: the portfolio's case study.
const PORTFOLIO = `https://ily2a.net https://www.ily2a.net${isDev ? ' http://localhost:3000' : ''}`

const contentSecurityPolicy = (frameAncestors: string) => [
  "default-src 'self'",
  // Next.js requires unsafe-inline for its runtime scripts (inline styles/scripts injected by the framework)
  // React dev mode requires unsafe-eval for callstack reconstruction; never used in production
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://vercel.live https://va.vercel-scripts.com`,
  // unsafe-inline also covers the styles UI SDK injects at runtime.
  "style-src 'self' 'unsafe-inline'",
  // GitHub avatars: the GitHub link's card (github.com/<handle>.png redirects to avatars.githubusercontent.com).
  "img-src 'self' data: blob: https://vercel.com https://vercel.live https://github.com https://avatars.githubusercontent.com",
  "font-src 'self' https://vercel.live",
  // Cal.com: the booking button's dialog.
  "frame-src https://vercel.live https://cal.com https://app.cal.com",
  // Vercel Analytics and Speed Insights report to this origin (/_vercel/...);
  // va.vercel-scripts.com only serves their dev-mode debug scripts.
  "connect-src 'self' https://va.vercel-scripts.com",
  "worker-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  // Modern equivalent of X-Frame-Options; blocks framing by any other origin.
  `frame-ancestors ${frameAncestors}`,
  "form-action 'self'",
].join('; ')

const securityHeaders = (frameAncestors: string) => [
  { key: 'Content-Security-Policy',   value: contentSecurityPolicy(frameAncestors) },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options',    value: 'nosniff' },
  { key: 'Referrer-Policy',           value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy',        value: 'camera=(), microphone=(), geolocation=()' },
]

const nextConfig: NextConfig = {
  compiler: {
    // Strip console.log in production; keep console.error for monitoring
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error'] } : false,
  },

  async redirects() {
    return [
      ...DOCS_REDIRECTS,
      ...SWIFT_REDIRECTS,
      // Code input became OTP input on 2026-12-22. Old links, and `shadcn add @ily2a/code-input`, still land.
      { source: '/docs/components/code-input', destination: '/docs/components/otp-input' },
      { source: '/docs/components/code-input.md', destination: '/docs/components/otp-input.md' },
      { source: '/r/code-input.json', destination: '/r/otp-input.json' },
    ].map((redirect) => ({ ...redirect, permanent: false }))
  },

  // Every docs page as Markdown, at its own address plus .md (src/app/md).
  async rewrites() {
    return [
      { source: '/docs.md', destination: '/md/docs' },
      { source: '/docs/:page.md', destination: '/md/docs/:page' },
      { source: '/docs/components/:page.md', destination: '/md/docs/components/:page' },
      { source: '/docs/components/:page/swiftui.md', destination: '/md/docs/components/:page/swiftui' },
    ]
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
        source: '/((?!embed/).*)',
        headers: [...securityHeaders("'self'"), { key: 'X-Frame-Options', value: 'SAMEORIGIN' }],
      },
      // No X-Frame-Options: it can't name another site, frame-ancestors can.
      {
        source: '/embed/(.*)',
        headers: securityHeaders(`'self' ${PORTFOLIO}`),
      },
    ]
  },
}

export default nextConfig
