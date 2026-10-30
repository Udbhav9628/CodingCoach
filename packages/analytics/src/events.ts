// Every analytics event, with the properties it carries. One event keeps one shape
// everywhere it's sent: add or change an event here, never at a call site.

interface SubmitFacts {
  topic_id: string;
  exercise_id: string | undefined;
  attempt_number: number;
  time_on_exercise_ms: number;
}

export interface AnalyticsEvents {
  theory_flow_viewed: { topic_id: string; topic_title: string; beat_count: number };
  theory_beat_advanced: { topic_id: string; from_beat: number; beat_kind: string | undefined };
  theory_flow_completed: { topic_id: string; topic_title: string };
  topic_completed: {
    topic_id: string;
    topic_title: string;
    total_exercises: number;
    total_failures: number;
    time_spent_ms: number;
  };
  exercise_submitted: SubmitFacts;
  exercise_failed: SubmitFacts & { issue_count: number; failed_issues: string[] };
  exercise_passed: SubmitFacts & { is_last_exercise: boolean };
  ai_chat_requested: { model: string; feature: string };
  ai_chat_error: { model: string; feature: string; status: number; error: unknown };
}

/** The browser sends its PostHog id with each AI request so the server can attribute the call. */
export const DISTINCT_ID_HEADER = 'x-posthog-distinct-id';
