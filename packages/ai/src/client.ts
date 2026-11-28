import { DISTINCT_ID_HEADER, getDistinctId } from '@coding-coach/analytics';
import type {
  CoachHelpRequest,
  CoachHelpResponse,
  CourseIntroAskRequest,
  CourseIntroAskResponse,
  SubmitReviewRequest,
  SubmitReviewResponse,
} from './types';
import { AI_REQUEST_TIMEOUT_MS } from './constants';

async function post<T>(feature: string, body: unknown, timeoutMs?: number): Promise<T | null> {
  try {
    const distinctId = getDistinctId();
    const response = await fetch(`/api/ai/${feature}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(distinctId ? { [DISTINCT_ID_HEADER]: distinctId } : {}),
      },
      body: JSON.stringify(body),
      signal: timeoutMs ? AbortSignal.timeout(timeoutMs) : undefined,
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.warn(`[ai] ${feature} failed (${response.status})`, detail.slice(0, 500));
      return null;
    }
    return (await response.json()) as T;
  } catch (error) {
    console.warn(`[ai] ${feature} failed:`, error instanceof Error ? error.message : error);
    return null;
  }
}

/** "Stuck? Ask me": a short spoken script that points at the learner's screen. */
export const askCoachHelp = (req: CoachHelpRequest) =>
  post<CoachHelpResponse>('coach-help', req, AI_REQUEST_TIMEOUT_MS);

/** A question asked during the course intro, answered about the course and the finished store. */
export const askCourseIntro = (req: CourseIntroAskRequest) =>
  post<CourseIntroAskResponse>('course-intro', req, AI_REQUEST_TIMEOUT_MS);

/** Submit on a task the coach grades: pass or fail, and what to fix. */
export const reviewSubmission = (req: SubmitReviewRequest) =>
  post<SubmitReviewResponse>('submit-review', req, AI_REQUEST_TIMEOUT_MS);
