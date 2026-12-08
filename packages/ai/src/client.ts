import { DISTINCT_ID_HEADER, getDistinctId } from '@coding-coach/analytics';
import type {
  CoachHelpRequest,
  CourseIntroAskRequest,
  CourseIntroAskResponse,
  ReplyEvent,
  SubmitReviewRequest,
} from './types';
import { AI_REQUEST_TIMEOUT_MS, REPLY_SILENCE_MS } from './constants';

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

/** A question asked during the course intro, answered about the course and the finished store. */
export const askCourseIntro = (req: CourseIntroAskRequest) =>
  post<CourseIntroAskResponse>('course-intro', req, AI_REQUEST_TIMEOUT_MS);

/** A coach reply, read as it streams in: `onEvent` gets each step as soon as it is finished, then `done`.
 *  Resolves true once `done` has come, false when the reply broke off or failed (or was cancelled). */
async function streamReply(
  feature: string,
  body: unknown,
  onEvent: (event: ReplyEvent) => void,
  signal: AbortSignal,
): Promise<boolean> {
  let done = false;
  // Given up only after a silence: a reply that keeps arriving is never cut off, however long it takes.
  const silence = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const heard = () => {
    clearTimeout(timer);
    timer = setTimeout(() => silence.abort(), REPLY_SILENCE_MS);
  };
  heard();
  try {
    const distinctId = getDistinctId();
    const response = await fetch(`/api/ai/${feature}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(distinctId ? { [DISTINCT_ID_HEADER]: distinctId } : {}),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.any([signal, silence.signal]),
    });
    if (!response.ok || !response.body) {
      const detail = await response.text().catch(() => '');
      console.warn(`[ai] ${feature} failed (${response.status})`, detail.slice(0, 500));
      return false;
    }
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';
    for (;;) {
      const { done: ended, value } = await reader.read();
      if (ended) break;
      heard();
      buffer += value;
      let nl: number;
      while ((nl = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, nl).trim();
        buffer = buffer.slice(nl + 1);
        if (!line) continue;
        const event = JSON.parse(line) as ReplyEvent;
        if (event.type === 'done') done = true;
        onEvent(event);
      }
    }
    if (!done) console.warn(`[ai] ${feature} broke off`);
    return done;
  } catch (error) {
    if (!signal.aborted)
      console.warn(`[ai] ${feature} failed:`, error instanceof Error ? error.message : error);
    return done;
  } finally {
    clearTimeout(timer);
  }
}

/** "Stuck? Ask me": a short spoken script that points at the learner's screen, streamed a step at a time. */
export const streamCoachHelp = (
  req: CoachHelpRequest,
  onEvent: (event: ReplyEvent) => void,
  signal: AbortSignal,
) => streamReply('coach-help', req, onEvent, signal);

/** Submit on a task the coach grades: pass or fail, and what to fix, streamed a step at a time. */
export const streamSubmitReview = (
  req: SubmitReviewRequest,
  onEvent: (event: ReplyEvent) => void,
  signal: AbortSignal,
) => streamReply('submit-review', req, onEvent, signal);

/** One step's line in the coach's voice, as an mp3 stream that starts before the whole line is made, or
 *  null when it could not be had. `sig` is the one its step came with. */
export async function fetchSpeech(
  text: string,
  sig: string,
  signal: AbortSignal,
): Promise<ReadableStream<Uint8Array> | null> {
  try {
    const response = await fetch('/api/ai/speech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, sig }),
      signal,
    });
    if (!response.ok || !response.body) {
      console.warn(`[ai] speech failed (${response.status})`);
      return null;
    }
    return response.body;
  } catch (error) {
    if (!signal.aborted)
      console.warn('[ai] speech failed:', error instanceof Error ? error.message : error);
    return null;
  }
}
