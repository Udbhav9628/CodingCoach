import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // PostHog is proxied through /ingest (app/ingest), which needs trailing slashes left alone.
  skipTrailingSlashRedirect: true,
  // Old /login links land on the order page. There is no separate sign-in screen.
  async redirects() {
    return [{ source: '/login', destination: '/learn?topicId=order-summary', permanent: false }];
  },
};

export default nextConfig;
