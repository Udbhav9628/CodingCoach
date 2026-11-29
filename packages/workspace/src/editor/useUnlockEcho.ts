import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { TourView } from '@coding-coach/coach';

interface Args {
  tour?: TourView;
  editorLocked: boolean;
  activeFile: string | undefined;
  editorReady: number;
  currentContent: string | undefined;
}

/** Returns `blockEcho`: while it is set, the editor's onChange must ignore what Monaco reports. Monaco reports
 *  setValue as an edit. While a tour has the editor locked those echoes are ignored; the one that arrives as the
 *  lock lifts, or as the lesson's tour ends, can be an empty document, and it would wipe the open file. The flag
 *  is raised in a layout effect so it is already set before Monaco's own effects. */
export function useUnlockEcho({
  tour,
  editorLocked,
  activeFile,
  editorReady,
  currentContent,
}: Args): RefObject<boolean> {
  const blockEcho = useRef(false);
  const wasLocked = useRef(false);
  const handledLeave = useRef(0);
  const [sawBuildTour, setSawBuildTour] = useState(false);
  const [leaves, setLeaves] = useState(0);
  if (tour?.kind === 'build' && !sawBuildTour) setSawBuildTour(true);
  if (sawBuildTour && !tour) {
    setSawBuildTour(false);
    setLeaves(leaves + 1);
  }
  useLayoutEffect(() => {
    const leaving = leaves !== handledLeave.current;
    if (editorLocked || wasLocked.current || leaving) blockEcho.current = true;
    handledLeave.current = leaves;
    wasLocked.current = editorLocked;
  }, [editorLocked, leaves]);

  // Clear after the echo Monaco queues, not before it.
  useEffect(() => {
    queueMicrotask(() => {
      blockEcho.current = false;
    });
  }, [editorLocked, tour, activeFile, editorReady, currentContent]);

  return blockEcho;
}
