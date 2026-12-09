import posthog from 'posthog-js';
import type { AnalyticsEvents } from './events';

/** Called once by the app, before anything renders. Off in development. Says whether PostHog is running. */
export function initAnalytics(): boolean {
  if (process.env.NODE_ENV !== 'development' && !posthog.__loaded)
    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_TOKEN!, {
      api_host: '/ingest',
      ui_host: 'https://us.posthog.com',
      defaults: '2026-01-30',
      capture_exceptions: true,
      // Session replay. Whether a session is kept is the PostHog project's own setting (Session replay on,
      // its sampling and minimum length); nothing here turns it off.
      disable_session_recording: false,
      session_recording: {
        // What a learner types (their questions to the coach, new file names) is what a replay is watched
        // for, and the app has no secret fields: sign-in happens in Google's own frame. Passwords would
        // still be masked.
        maskAllInputs: false,
        maskInputOptions: { password: true },
        // The learner's page and the goal page are sandboxed frames: each records itself and posts it here.
        recordCrossOriginIframes: true,
      },
      debug: false,
    });
  return !!posthog.__loaded;
}

let identified: string | null = null;

/** Ties this browser's events and recordings to the signed-in learner, by their account id only, and
 *  starts a fresh anonymous id once they sign out. */
export function identifyLearner(userId: string | null) {
  if (!posthog.__loaded) return;
  if (userId && userId !== identified) posthog.identify(userId);
  else if (!userId && identified) posthog.reset();
  identified = userId;
}

export function track<E extends keyof AnalyticsEvents>(event: E, properties: AnalyticsEvents[E]) {
  posthog.capture(event, properties);
}

export function getDistinctId(): string | undefined {
  return posthog.__loaded ? posthog.get_distinct_id() : undefined;
}
