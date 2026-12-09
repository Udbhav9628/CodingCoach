import path from 'node:path';
import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV !== 'production';

// Supabase and Google sign-in are the only third-party origins the browser talks to; PostHog goes through
// /ingest.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).host
  : '';

// The learner's preview iframes are srcdoc frames, which inherit this policy, so `connect-src`
// is also what stops a learner's script from sending anything off-site. Their frames need
// 'unsafe-inline' (the page's own script); Next's inline bootstrap scripts need it too. Nothing in the
// app's own code evaluates strings; 'unsafe-eval' stays until Monaco and the preview are checked
// without it. Monaco loads from jsDelivr and builds its workers from blob: URLs.
// Google One Tap and its button load from accounts.google.com/gsi/ and draw inside its iframes.
const googleSignIn = 'https://accounts.google.com/gsi/';

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net ${googleSignIn}client`,
  `style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net ${googleSignIn}style`,
  "font-src 'self' data: https://cdn.jsdelivr.net",
  "img-src 'self' data: blob: https:",
  // Remotion's shared audio tags start on a silent `data:` mp3 to unlock audio on the first tap.
  "media-src 'self' blob: data:",
  `connect-src 'self' ${googleSignIn} ${supabaseHost ? `https://${supabaseHost} wss://${supabaseHost}` : ''} ${isDev ? 'ws://localhost:* http://localhost:*' : ''}`.trim(),
  "worker-src 'self' blob:",
  `frame-src 'self' blob: about: ${googleSignIn}`,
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
    '@coding-coach/content',
    '@coding-coach/data',
    '@coding-coach/sandbox',
    '@coding-coach/ui',
    '@coding-coach/workspace',
  ],
  // Packages live above this app's folder, so the bundler's root is the repo root.
  turbopack: { root: path.join(import.meta.dirname, '../..') },
  // PostHog is proxied through /ingest (app/ingest), which needs trailing slashes left alone.
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
