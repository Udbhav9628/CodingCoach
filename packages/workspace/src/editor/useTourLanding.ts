import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { TourView } from '@coding-coach/coach';
import type { PreviewFile } from '@coding-coach/sandbox';

interface Args {
  tour?: TourView;
  /** Where the cursor rests once the lesson's tour ends. */
  tourLeaveAt?: { file: string; line: string };
  editorLocked: boolean;
  files: PreviewFile[];
  activeFile: string | undefined;
  setActiveFile: (name: string) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editorRef: RefObject<any>;
  filesRef: RefObject<PreviewFile[]>;
  originalRef: RefObject<PreviewFile[]>;
  onFilesChangeRef: RefObject<(files: PreviewFile[]) => void>;
  editorReady: number;
  currentContent: string | undefined;
}

/** When the lesson's tour ends, opens the file it names and rests the cursor on its line. Returns
 *  `blockEcho`: while it is set, the editor's onChange must ignore what Monaco reports. */
export function useTourLanding({
  tour,
  tourLeaveAt,
  editorLocked,
  files,
  activeFile,
  setActiveFile,
  editorRef,
  filesRef,
  originalRef,
  onFilesChangeRef,
  editorReady,
  currentContent,
}: Args) {
  // Monaco reports setValue as an edit. While the intro has the editor locked
  // those echoes are ignored; the one that arrives as the lock lifts can be an
  // empty document, and it would wipe the open file back to line 1. The flag is
  // raised in a layout effect so it is already set before Monaco's own effects.
  const blockEcho = useRef(false);
  const wasLocked = useRef(false);
  const pendingLand = useRef<{ file: string; line: string } | null>(null);
  const handledLeave = useRef(0);
  const [sawBuildTour, setSawBuildTour] = useState(false);
  const [leave, setLeave] = useState<{
    n: number;
    at: { file: string; line: string } | null;
  }>({ n: 0, at: null });
  if (tour?.kind === 'build' && !sawBuildTour) setSawBuildTour(true);
  if (sawBuildTour && !tour) {
    setSawBuildTour(false);
    setLeave({ n: leave.n + 1, at: tourLeaveAt ?? null });
    if (
      tourLeaveAt &&
      files.some((f) => f.name === tourLeaveAt.file) &&
      activeFile !== tourLeaveAt.file
    ) {
      setActiveFile(tourLeaveAt.file);
    }
  }
  useLayoutEffect(() => {
    const leaving = leave.n !== handledLeave.current;
    if (editorLocked || wasLocked.current || leaving) blockEcho.current = true;
    if (leaving) {
      pendingLand.current = leave.at;
      handledLeave.current = leave.n;
    }
    wasLocked.current = editorLocked;
  }, [editorLocked, leave]);

  // After the intro, rest the cursor on the line the tour names. If the
  // unlock echo already cleared the model, put the plan back first.
  useEffect(() => {
    const spot = pendingLand.current;
    const editor = editorRef.current;
    const model = editor?.getModel();
    if (spot && editor && model) {
      const open = model.uri.path.replace(/^\//, '');
      if (open === spot.file) {
        const live = filesRef.current.find((f) => f.name === spot.file);
        const planned = originalRef.current.find((f) => f.name === spot.file)?.content ?? '';
        const wanted = live?.content.trim() ? live.content : planned;
        if (wanted && model.getValue() !== wanted) {
          blockEcho.current = true;
          editor.setValue(wanted);
        }
        if (live && wanted && live.content !== wanted) {
          onFilesChangeRef.current(
            filesRef.current.map((f) => (f.name === spot.file ? { ...f, content: wanted } : f)),
          );
        }
        const at = (wanted || model.getValue())
          .split('\n')
          .findIndex((line: string) => line.includes(spot.line));
        if (at >= 0) {
          const line = at + 1;
          editor.revealLineInCenter(line);
          editor.setPosition({ lineNumber: line, column: 1 });
          editor.focus();
        }
        pendingLand.current = null;
      }
    }
    // Clear after the echo Monaco queues from setValue, not before it.
    queueMicrotask(() => {
      blockEcho.current = false;
    });
  }, [
    editorRef,
    filesRef,
    originalRef,
    onFilesChangeRef,
    editorLocked,
    tour,
    activeFile,
    editorReady,
    currentContent,
  ]);

  return blockEcho;
}
