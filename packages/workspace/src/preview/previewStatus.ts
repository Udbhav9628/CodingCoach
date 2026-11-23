import type { PreviewFile } from '@coding-coach/sandbox';
import type { ConsoleLine } from './ConsolePanel';
import type { AppError } from './usePreviewFrame';
import { explainNullError } from '../editor/idAssist';
import { PAGE_RENDERED_NOTHING, UNDO_TIP_MAC, UNDO_TIP_OTHER } from '../constants';

interface Args {
  tourOn: boolean;
  /** A project the learner builds from nothing. */
  open: boolean;
  files: PreviewFile[];
  originalFiles: PreviewFile[];
  applied: PreviewFile[];
  appError: AppError | null;
  blank: boolean;
}

/** Whether the page is live, stopped or still empty, and what the Console says about a stop. */
export function previewStatus({
  tourOn,
  open,
  files,
  originalFiles,
  applied,
  appError,
  blank,
}: Args) {
  // On a project built from nothing, a blank page is normal until the first tag. One that lost a
  // starter file isn't built from nothing, so it stops.
  const lostStarter = originalFiles.some((o) => !files.some((f) => f.name === o.name));
  const empty = open && !lostStarter && files.every((f) => !f.content.trim());
  // While the coach builds the page, a half-typed page isn't a fault.
  const stopped = !tourOn && !empty && (!!appError || blank);
  const status = empty ? 'empty' : stopped ? 'stopped' : 'live';
  const statusDot = empty ? 'bg-code-text-muted' : stopped ? 'bg-danger' : 'bg-success';
  // A stop is told in the Console, where a developer looks, with the shortcut that takes the
  // last change back. No banner and no button: undo is what they will use in any editor.
  const stoppedLines: ConsoleLine[] = [];
  if (stopped) {
    const spot = appError
      ? explainNullError(
          appError.message,
          appError.line
            ? applied.find((f) => f.name === appError.file)?.content.split('\n')[appError.line - 1]
            : undefined,
        )
      : null;
    const where = appError?.line
      ? ` (${appError.file ? `${appError.file}, ` : ''}line ${appError.line})`
      : '';
    stoppedLines.push(
      {
        level: 'error',
        text: appError ? `${spot ?? appError.message}${where}` : PAGE_RENDERED_NOTHING,
        id: -1,
      },
      {
        level: 'tip',
        text: /Mac|iPhone|iPad/.test(navigator.userAgent) ? UNDO_TIP_MAC : UNDO_TIP_OTHER,
        id: -2,
      },
    );
  }
  return { status, statusDot, stoppedLines };
}
