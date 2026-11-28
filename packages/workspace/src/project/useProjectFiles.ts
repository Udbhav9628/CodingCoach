import { useRef, useState } from 'react';
import { filesAt, typeInto, type TopicTask, type TourStep } from '@coding-coach/content';
import { useTour, type TourEvent } from '@coding-coach/coach';
import type { PreviewFile, CheckResult } from '@coding-coach/sandbox';
import { draftKey, goalsKey, loadDraft, tourKey } from './drafts';

function shouldTour(task: TopicTask | undefined, verify: boolean): boolean {
  const project = task?.appProject;
  if (!task || !project?.tour || verify) return false;
  try {
    return !localStorage.getItem(tourKey(task.id)) && !loadDraft(draftKey(task.id));
  } catch {
    return false;
  }
}

/** How many goals the learner has reached. It is saved, so deleting a goal's markup never hides the
 *  goal. A draft saved before progress was is read from its goals' markers. */
function reachedAt(task: TopicTask | undefined, files: PreviewFile[] | null): number {
  const goals = task?.appProject?.goals ?? [];
  if (!task || !goals.length) return 0;
  let saved = 0;
  try {
    saved = Number(localStorage.getItem(goalsKey(task.id))) || 0;
  } catch {}
  const html = files?.find((file) => file.name === 'index.html')?.content ?? '';
  const onPage = goals.reduce(
    (n, goal, i) => (goal.marker && html.includes(goal.marker) ? i + 1 : n),
    0,
  );
  return Math.min(goals.length, Math.max(1, saved, onPage));
}

function saveReached(task: TopicTask | undefined, reached: number) {
  if (!task) return;
  try {
    localStorage.setItem(goalsKey(task.id), String(reached));
  } catch {}
}

/** After the tour, keep the learner's file unless live state never got a body (empty string). */
function handoffContent(written: string, mine: PreviewFile | undefined, complete: boolean): string {
  if (!complete || !mine) return written;
  const cur = mine.content ?? '';
  return cur.trim() ? cur : written;
}

// A saved draft wins over the starter: the learner's files exist nowhere else. Read here, not in the
// workspace, so there is no render-phase storage read or hydration mismatch.
function startingFiles(task: TopicTask | undefined): PreviewFile[] | null {
  if (!task?.appProject) return null;
  const authored = task.appProject.files;
  const saved = loadDraft(draftKey(task.id));
  // Whether a file is locked is the lesson's call, not the learner's: a draft saved while the lesson locked a file must not keep it locked after the lesson changes.
  if (saved)
    return saved.map((f) => ({
      ...f,
      readOnly: authored.find((a) => a.name === f.name)?.readOnly,
    }));
  return authored.map((f) => ({ ...f }));
}

export function useProjectFiles(task: TopicTask | undefined) {
  const [files, setFiles] = useState<PreviewFile[] | null>(null);
  const [coach, setCoach] = useState<
    | { kind: 'build' }
    | { kind: 'bridge'; steps: TourStep[]; seed: PreviewFile[]; goal: number }
    | null
  >(null);
  const [showGoal, setShowGoal] = useState<{ goal: number; run: number } | null>(null);
  const [reached, setReached] = useState(0);
  const reach = (count: number) => {
    if (count <= reached) return;
    setReached(count);
    saveReached(task, count);
  };
  const tourOn = coach?.kind === 'build';
  const tourStash = useRef<PreviewFile[] | null>(null);

  const openTask = (next: TopicTask | undefined, verify: boolean) => {
    const touring = shouldTour(next, verify);
    const opening = touring ? [] : startingFiles(next);
    setFiles(opening);
    setReached(reachedAt(next, opening));
    setCoach(touring ? { kind: 'build' } : null);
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

  const replayTour = () => {
    if (!task || coach) return;
    tourStash.current = files;
    setFiles([]);
    setCoach({ kind: 'build' });
  };

  // A passing goal brings in the next goal's page, once. A goal already reached is never brought in
  // again, and a page that already has the goal's marker is counted as reached, not retyped.
  const syncGoals = (results: CheckResult[]) => {
    const goals = task?.appProject?.goals ?? [];
    if (coach || !files) return;
    const pass = (label: string) => !!results.find((r) => r.label === label)?.pass;
    const next = goals.findIndex((goal) => !pass(goal.label));
    const goal = goals[next];
    const html = files.find((file) => file.name === 'index.html')?.content ?? '';
    if (next < 1 || next < reached || !goal?.bringIn || !pass(goals[next - 1].label)) return;
    if (goal.marker && html.includes(goal.marker)) {
      reach(next + 1);
      return;
    }
    setCoach({ kind: 'bridge', steps: goal.bringIn, seed: files, goal: next });
  };

  const finishBridge = () => {
    if (coach?.kind !== 'bridge') return;
    setFiles(filesAt(coach.steps, coach.steps.length, coach.seed));
    reach(coach.goal + 1);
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
      onAppend: (name, text, at) =>
        setFiles((prev) =>
          (prev ?? []).map((f) =>
            f.name === name ? { ...f, content: typeInto(f.content, text, at) } : f,
          ),
        ),
      onReset: setFiles,
      onApply: (name, from, to) =>
        setFiles((prev) =>
          (prev ?? []).map((f) =>
            f.name === name ? { ...f, content: f.content.replace(from, to) } : f,
          ),
        ),
      onDone: (complete) => (coach?.kind === 'bridge' ? finishBridge() : finishTour(complete)),
    },
    coach?.kind === 'bridge' ? { kind: 'bridge', seed: coach.seed } : { kind: 'build' },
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
    reachedGoals: reached,
    showGoal,
    goalShowDone: () => setShowGoal(null),
  };
}
