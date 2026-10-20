'use client';
import posthog from 'posthog-js';
import { PostHogProvider } from 'posthog-js/react';

// PostHog is initialized in instrumentation-client.ts (Next.js 16 pattern).
// This provider makes the posthog instance available to hooks like usePostHog().
export function PHProvider({ children }: { children: React.ReactNode }) {
  return <PostHogProvider client={posthog}>{children}</PostHogProvider>;
}
