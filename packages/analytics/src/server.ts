import { PostHog } from 'posthog-node';
import type { AnalyticsEvents } from './events';

let posthogClient: PostHog | null = null;

function getPostHogClient() {
  if (process.env.NODE_ENV === 'development') {
    return { capture: () => {}, flush: async () => {} } as unknown as PostHog;
  }
  if (!posthogClient) {
    posthogClient = new PostHog(process.env.NEXT_PUBLIC_POSTHOG_TOKEN!, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
      flushAt: 1,
      flushInterval: 0,
    });
  }
  return posthogClient;
}

export function trackServer<E extends keyof AnalyticsEvents>(
  distinctId: string,
  event: E,
  properties: AnalyticsEvents[E],
) {
  getPostHogClient().capture({ distinctId, event, properties });
}

/** Sends what's queued. Serverless functions can end before PostHog's own timer fires. */
export function flushServerEvents() {
  return getPostHogClient().flush();
}
