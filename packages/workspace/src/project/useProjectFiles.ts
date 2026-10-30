import { useRef, useState } from 'react';
import { filesAt, typeInto, type TopicTask, type TourStep } from '@coding-coach/content';
import { useTour, type TourEvent } from '@coding-coach/coach';
import type { PreviewFile } from '@coding-coach/sandbox';
import type { CheckResult } from '@coding-coach/sandbox';
import { draftKey, loadDraft, tourKey } from './drafts';

/** Plays once, and never over work already saved. */
function shouldTour(task: TopicTask | undefined, verify: boolean): boolean {
  const project = task?.appProject;
  if (!task || !project?.tour || verify) return false;
  try {
    return !localStorage.getItem(tourKey(task.id)) && !loadDraft(draftKey(task.id));
  } catch {
    return false;
  }
}

/** Goals whose elements are already in `html`. The page grows a goal at a time,
 *  so a reload shows exactly the goals the learner has reached. */
export function goalsOnPage<T extends { marker: string }>(html: string, goals: T[]): T[] {
  return goals.filter((goal) => html.includes(goal.marker));
}

/** After the tour, keep the learner's file unless live state never got a body (empty string). */
function handoffContent(written: string, mine: PreviewFile | undefined, complete: boolean): string {
  if (!complete || !mine) return written;
  const cur = mine.content ?? '';
  return cur.trim() ? cur : written;
}

/**
 * The files a task opens with.
 *
 * A saved draft wins over the authored starter, because on an `editable: 'open'`
 * project the learner wrote those files and there is nothing else to get them
 * back from. It is read when the task opens rather than in the workspace, so
 * there is no render-phase storage read and no SSR hydration mismatch.
 */
function startingFiles(task: TopicTask | undefined): PreviewFile[] | null {
  if (!task?.appProject) return null;
  const saved = loadDraft(draftKey(task.id));
  if (saved) return saved;
  return task.appProject.files.map((f) => ({ ...f }));
}

export function useProjectFiles(task: TopicTask | undefined) {
  const [files, setFiles] = useState<PreviewFile[] | null>(null);
  // One coach run at a time: the opening tour, or the coach adding the next goal's page.
  const [coach, setCoach] = useState<
    | { kind: 'intro' }
    | { kind: 'bridge'; steps: TourStep[]; seed: PreviewFile[]; goal: number }
    | null
  >(null);
  /** Set when a bridge finishes: play that goal on the page, then hand over. */
  const [showGoal, setShowGoal] = useState<{ goal: number; run: number } | null>(null);
  const tourOn = coach?.kind === 'intro';
  // Work the learner already had when they chose to watch the intro again.
  const tourStash = useRef<PreviewFile[] | null>(null);

  const openTask = (next: TopicTask | undefined, verify: boolean) => {
    const touring = shouldTour(next, verify);
    // The intro builds the project in front of them, so it starts empty.
    setFiles(touring ? [] : startingFiles(next));
    setCoach(touring ? { kind: 'intro' } : null);
    setShowGoal(null);
  };

  /** `complete`: watched to the end, so what's on screen (their edit included)
   *  is kept. Skipped: the finished page. Either way the page files lock. */
  const finishTour = (complete: boolean) => {
    if (!task) return;
    const stash = tourStash.current;
    tourStash.current = null;
    if (stash && stash.length) {
      setFiles(stash);
    } else {
      const steps = task.appProject?.tour?.steps ?? [];
      const written = filesAt(steps, steps.length);
      setFiles((prev) => {
        const current = prev ?? [];
        const page = written.map((w) => {
          const mine = complete ? current.find((f) => f.name === w.name) : undefined;
          const canonical = task.appProject?.files.find((f) => f.name === w.name);
          return {
            ...w,
            content: handoffContent(w.content, mine, complete),
            readOnly: canonical ? !!canonical.readOnly : true,
          };
        });
        return [...page, ...current.filter((f) => !written.some((w) => w.name === f.name))];
      });
    }
    try {
      localStorage.setItem(tourKey(task.id), '1');
    } catch {}
    setCoach(null);
  };

  // Plays on an empty project; their files come back after.
  const replayTour = () => {
    if (!task || coach) return;
    tourStash.current = files;
    setFiles([]);
    setCoach({ kind: 'intro' });
  };

  // A passing goal brings in the next goal's page, once: the marker is the
  // guard, so a reload that already has that page does not type it again.
  const syncGoals = (results: CheckResult[]) => {
    const goals = task?.appProject?.goals ?? [];
    if (coach || !files) return;
    const pass = (label: string) => !!results.find((r) => r.label === label)?.pass;
    const next = goals.findIndex((goal) => !pass(goal.label));
    const goal = goals[next];
    const html = files.find((file) => file.name === 'index.html')?.content ?? '';
    if (next < 1 || !goal?.bringIn || html.includes(goal.marker) || !pass(goals[next - 1].label))
      return;
    setCoach({ kind: 'bridge', steps: goal.bringIn, seed: files, goal: next });
  };

  const finishBridge = () => {
    if (coach?.kind !== 'bridge') return;
    setFiles(filesAt(coach.steps, coach.steps.length, coach.seed));
    setShowGoal({ goal: coach.goal, run: Date.now() });
    setCoach(null);
  };

  const { view: coachView, notify } = useTour(
    coach?.kind === 'bridge' ? coach.steps : task?.appProject?.tour?.steps,
    !!coach,
    {
      onCreate: (name, language) =>
        setFiles((prev) =>
          prev?.some((f) => f.name === name)
            ? prev
            : [...(prev ?? []), { name, language, content: '' }],
        ),
      onAppend: (name, text, before) =>
        setFiles((prev) =>
          (prev ?? []).map((f) =>
            f.name === name ? { ...f, content: typeInto(f.content, text, before) } : f,
          ),
        ),
      onReset: setFiles,
      onDone: (complete) => (coach?.kind === 'bridge' ? finishBridge() : finishTour(complete)),
    },
    coach?.kind === 'bridge' ? { kind: 'bridge', seed: coach.seed } : { kind: 'intro' },
  );

  const tourNotify = (event: TourEvent) => {
    if (tourOn) notify(event);
  };

  const edit = (next: PreviewFile[]) => {
    setFiles(next);
    tourNotify({ type: 'edit', files: next });
  };

  return {
    files,
    edit,
    openTask,
    tourOn,
    coachOn: !!coach,
    coachView,
    tourNotify,
    replayTour,
    syncGoals,
    showGoal,
    goalShowDone: () => setShowGoal(null),
  };
}
