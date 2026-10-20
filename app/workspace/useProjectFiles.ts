import { useRef, useState } from 'react';
import type { TopicTask } from '@/app/content';
import { typeInto, useTour, type TourEvent } from '@/app/coach/useTour';
import type { PreviewFile } from './previewRuntime';
import { draftKey, loadDraft } from './drafts';

const tourKey = (exerciseId: string) => `learn:tour:${exerciseId}`;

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

/** The files the tour writes, complete and locked: the pair wrote them. */
function tourFiles(task: TopicTask): PreviewFile[] {
  const out: PreviewFile[] = [];
  for (const step of task.appProject?.tour?.steps ?? []) {
    if (step.create)
      out.push({
        name: step.create.file,
        language: step.create.language,
        content: '',
        readOnly: true,
      });
    if (step.type) {
      const f = out.find((x) => x.name === step.type!.file);
      if (f) f.content = typeInto(f.content, step.type.code, step.type.before);
    }
  }
  return out;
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
  const [tourOn, setTourOn] = useState(false);
  // Work the learner already had when they chose to watch the intro again.
  const tourStash = useRef<PreviewFile[] | null>(null);

  const openTask = (next: TopicTask | undefined, verify: boolean) => {
    const touring = shouldTour(next, verify);
    // The intro builds the project in front of them, so it starts empty.
    setFiles(touring ? [] : startingFiles(next));
    setTourOn(touring);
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
      const written = tourFiles(task);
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
    setTourOn(false);
  };

  // Plays on an empty project; their files come back after.
  const replayTour = () => {
    if (!task || tourOn) return;
    tourStash.current = files;
    setFiles([]);
    setTourOn(true);
  };

  const { view: tourView, notify } = useTour(task?.appProject?.tour?.steps, tourOn, {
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
    onDone: finishTour,
  });

  const tourNotify = (event: TourEvent) => {
    if (tourOn) notify(event);
  };

  const edit = (next: PreviewFile[]) => {
    setFiles(next);
    tourNotify({ type: 'edit', files: next });
  };

  return { files, edit, openTask, tourOn, tourView, tourNotify, replayTour };
}
