'use client';
import { useEffect } from 'react';
import posthog from 'posthog-js';
import { PostHogProvider } from 'posthog-js/react';
import { identifyLearner } from '@coding-coach/analytics';
import { onUserChange } from '@coding-coach/data';

// PostHog is initialized in instrumentation-client.ts.
export function PHProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => onUserChange(identifyLearner), []);
  return <PostHogProvider client={posthog}>{children}</PostHogProvider>;
}
