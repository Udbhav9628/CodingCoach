import { DISTINCT_ID_HEADER, getDistinctId } from '@coding-coach/analytics';
import type { CoachHelpRequest, CoachHelpResponse } from './types';

// Resolves null when no usable answer came back, so the caller says so instead of guessing. The prompt and the model stay on the server.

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
  post<CoachHelpResponse>('coach-help', req, 20_000);
