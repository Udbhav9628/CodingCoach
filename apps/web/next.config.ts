import path from 'node:path';
import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV !== 'production';

// Supabase is the only third-party origin the browser talks to; PostHog goes through /ingest.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).host
  : '';

// The learner's preview iframes are srcdoc frames, which inherit this policy, so `connect-src`
// is also what stops a learner's script from sending anything off-site. Their frames need
// 'unsafe-inline' (the page's own script) and 'unsafe-eval' (the check script runs through
// `new Function`); Next's inline bootstrap scripts need 'unsafe-inline' too. Monaco loads from
// jsDelivr and builds its workers from blob: URLs.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net`,
  "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
  "font-src 'self' data: https://cdn.jsdelivr.net",
  "img-src 'self' data: blob: https:",
  // Remotion's shared audio tags start on a silent `data:` mp3 to unlock audio on the first tap.
  "media-src 'self' blob: data:",
  `connect-src 'self' ${supabaseHost ? `https://${supabaseHost} wss://${supabaseHost}` : ''} ${isDev ? 'ws://localhost:* http://localhost:*' : ''}`.trim(),
  "worker-src 'self' blob:",
  "frame-src 'self' blob: about:",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // The workspace packages ship TypeScript source, so Next compiles them with the app.
  transpilePackages: [
    '@coding-coach/ai',
    '@coding-coach/analytics',
    '@coding-coach/coach',
    '@coding-coach/coach-core',
    '@coding-coach/content',
    '@coding-coach/data',
    '@coding-coach/sandbox',
    '@coding-coach/theory',
    '@coding-coach/ui',
    '@coding-coach/workspace',
  ],
  // Packages live above this app's folder, so the bundler's root is the repo root.
  turbopack: { root: path.join(import.meta.dirname, '../..') },
  // PostHog is proxied through /ingest (app/ingest), which needs trailing slashes left alone.
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
