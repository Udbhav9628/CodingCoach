import type { PreviewFile } from '@coding-coach/sandbox';
import { DRAFT_VERSION, DRAFT_MAX_BYTES } from '../constants';

export function saveDraft(key: string, files: PreviewFile[]) {
  try {
    const payload = JSON.stringify({ v: DRAFT_VERSION, savedAt: Date.now(), files });
    if (payload.length > DRAFT_MAX_BYTES) return;
    localStorage.setItem(key, payload);
  } catch {
    // Private mode, or the quota is full. A lost draft is bad; a crash is worse.
  }
}

export function loadDraft(key: string): PreviewFile[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.v !== DRAFT_VERSION || !Array.isArray(parsed.files)) return null;
    return parsed.files as PreviewFile[];
  } catch {
    return null;
  }
}

export function clearDraft(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* nothing to do */
  }
}

// One key per exercise, so two projects can't overwrite each other.
export const draftKey = (exerciseId: string) => `learn:files:${exerciseId}`;

/** How many of a task's goals the learner has reached. */
export const goalsKey = (exerciseId: string) => `learn:goals:${exerciseId}`;

/** Set once the learner has seen a task's tour, so it never replays. */
export const tourKey = (exerciseId: string) => `learn:tour:${exerciseId}`;

/** Set once the learner has seen a lesson's course intro, so it plays only the first time. */
export const introKey = (topicId: string) => `learn:intro:${topicId}`;
