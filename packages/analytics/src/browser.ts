import posthog from 'posthog-js';
import type { AnalyticsEvents } from './events';

/** Called once by the app, before anything renders. Off in development. */
export function initAnalytics() {
  if (process.env.NODE_ENV !== 'development' && !posthog.__loaded)
    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_TOKEN!, {
      api_host: '/ingest',
      ui_host: 'https://us.posthog.com',
      defaults: '2026-01-30',
      capture_exceptions: true,
      debug: false,
    });
}

export function track<E extends keyof AnalyticsEvents>(event: E, properties: AnalyticsEvents[E]) {
  posthog.capture(event, properties);
}

/** The visitor's PostHog id, or undefined while analytics isn't running. */
export function getDistinctId(): string | undefined {
  return posthog.__loaded ? posthog.get_distinct_id() : undefined;
}
