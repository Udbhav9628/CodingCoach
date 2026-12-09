import { useRef, useState } from 'react';
import { filesAt, typeInto, type TopicTask, type TourStep } from '@coding-coach/content';
import { useTour, type TourEvent } from '@coding-coach/coach';
import type { PreviewFile } from '@coding-coach/sandbox';
import { draftKey, loadDraft, tourKey } from './drafts';

function shouldTour(task: TopicTask | undefined): boolean {
  const project = task?.appProject;
  if (!task || !project?.tour) return false;
  try {
    return !localStorage.getItem(tourKey(task.id)) && !loadDraft(draftKey(task.id));
  } catch {
    return false;
  }
}

/** After the tour, keep the learner's file unless live state never got a body (empty string). */
function handoffContent(written: string, mine: PreviewFile | undefined, complete: boolean): string {
  if (!complete || !mine) return written;
  const cur = mine.content ?? '';
  return cur.trim() ? cur : written;
}

/** The page a task's tour opens on: an earlier lesson's finished page, or nothing. */
const tourStart = (task: TopicTask | undefined): PreviewFile[] =>
  (task?.appProject?.tour?.start ?? []).map((f) => ({ ...f }));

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
  // `brief`: the task, open from a tap on Task until they close it: the goal page beside theirs, and Play says
  // the tour's step that set the task again.
  const [coach, setCoach] = useState<
    { kind: 'build' } | { kind: 'brief'; steps: TourStep[]; seed: PreviewFile[] } | null
  >(null);
  const tourOn = coach?.kind === 'build';
  const tourStash = useRef<PreviewFile[] | null>(null);

  const openTask = (next: TopicTask | undefined) => {
    const touring = shouldTour(next);
    setFiles(touring ? tourStart(next) : startingFiles(next));
    setCoach(touring ? { kind: 'build' } : null);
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
      const written = filesAt(steps, steps.length, tourStart(task));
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
    setFiles(tourStart(task));
    setCoach({ kind: 'build' });
  };

  const tour = task?.appProject?.tour;
  const briefStep = tour?.steps.find((step) => step.id === tour.brief);
  const playBrief =
    briefStep && files
      ? () => {
          if (!coach) setCoach({ kind: 'brief', steps: [briefStep], seed: files });
        }
      : undefined;

  const { view: coachView, notify } = useTour(
    coach?.kind === 'brief' ? coach.steps : tour?.steps,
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
      onDone: (complete) => {
        if (coach?.kind !== 'brief') return finishTour(complete);
        // Said to the end, it goes back to the goal page, ready to play again (a new run); skipped, it closes.
        setCoach(complete ? { ...coach, steps: [...coach.steps] } : null);
      },
    },
    coach?.kind === 'brief'
      ? { kind: 'brief', seed: coach.seed }
      : { kind: 'build', seed: tourStart(task) },
  );

  const closeTask = () => setCoach((c) => (c?.kind === 'brief' ? null : c));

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
    playBrief,
    closeTask,
  };
}
