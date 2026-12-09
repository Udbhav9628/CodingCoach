import { useState, type RefObject } from 'react';
import type { PreviewFile } from '@coding-coach/sandbox';

/** The files as last saved, which is what the page is built from. Typing alone does not rebuild it.
 *  While `autoApply` is on (a tour, or the coach typing), the page follows what is typed instead. */
export function useSavedFiles(
  files: PreviewFile[],
  autoApply: boolean,
  filesRef: RefObject<PreviewFile[]>,
) {
  const [savedFiles, setSavedFiles] = useState(files);
  const [wasAutoApply, setWasAutoApply] = useState(autoApply);
  const leavingLiveApply = wasAutoApply && !autoApply;
  if (wasAutoApply !== autoApply) {
    setWasAutoApply(autoApply);
    if (!autoApply) setSavedFiles(files);
  }
  // Same render the tour ends, `savedFiles` is still stale; use live `files` once.
  const applied = autoApply || leavingLiveApply ? files : savedFiles;
  const unsaved = new Set(
    autoApply
      ? []
      : files
          .filter((f) => savedFiles.find((s) => s.name === f.name)?.content !== f.content)
          .map((f) => f.name),
  );
  // Reads the ref: Monaco's ⌘S command is registered once, with the first render's `save`.
  const save = (typed: PreviewFile[] = filesRef.current) => setSavedFiles(typed);

  return { applied, unsaved, dirty: unsaved.size > 0, save, setSavedFiles };
}
