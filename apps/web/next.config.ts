import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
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
