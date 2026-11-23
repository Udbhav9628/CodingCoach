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
  exercise_hint_shown: SubmitFacts & { hint_kind: string };
  exercise_passed: SubmitFacts & { is_last_exercise: boolean };
  ai_chat_requested: { model: string; feature: string };
  ai_chat_completed: {
    model: string;
    feature: string;
    input_tokens: number;
    cached_input_tokens: number;
    output_tokens: number;
    reasoning_tokens: number;
    latency_ms: number;
  };
  ai_chat_error: {
    model: string;
    feature: string;
    /** The HTTP status, or null when the call never got one (a timeout, a network failure, a bad reply). */
    status: number | null;
    error: unknown;
    /** What failed. askModel's events predate it and leave it out. */
    kind?: 'http' | 'timeout' | 'network' | 'invalid_output' | 'no_output';
  };
  /** One action from a course-intro answer, after the browser ran it. `status` is the tool's own result. */
  intro_action_run: { name: string; status: string };
}
