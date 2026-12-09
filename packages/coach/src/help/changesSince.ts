import { structuredPatch } from 'diff';
import type { PreviewFile } from '@coding-coach/sandbox';
import type { ChangesSince, Screen } from '@coding-coach/ai';

// "Still stuck" only means something if the coach sees what they tried: one snapshot per coach turn,
// compared with now at the next one. Nothing is cut: every changed line goes, in full.

export interface Snapshot {
  files: Record<string, string>;
  error: string | null;
  consoleCount: number;
}

export function snapshot(files: PreviewFile[], error: Screen['error'], logs: string[]): Snapshot {
  return {
    files: Object.fromEntries(files.filter((f) => !f.readOnly).map((f) => [f.name, f.content])),
    error: error?.message ?? null,
    consoleCount: logs.length,
  };
}

/** Each run of changed lines, with no lines around it: where it starts in the file now, what was there and
 *  what is there now. */
function editsOf(file: string, before: string, after: string): ChangesSince['edits'] {
  if (before === after) return [];
  return structuredPatch(file, file, before, after, '', '', { context: 0 }).hunks.map((h) => ({
    file,
    line: h.newStart,
    // "\ No newline at end of file" is a note of the diff format, not a line of theirs.
    removed: h.lines.filter((l) => l.startsWith('-')).map((l) => l.slice(1)),
    added: h.lines.filter((l) => l.startsWith('+')).map((l) => l.slice(1)),
  }));
}

/** Every edit from one version of their own files to another; a file only in one counts as all lines added
 *  or all removed. */
function editsBetween(then: Record<string, string>, files: PreviewFile[]): ChangesSince['edits'] {
  const own = files.filter((f) => !f.readOnly);
  const names = [...new Set([...Object.keys(then), ...own.map((f) => f.name)])];
  return names.flatMap((name) =>
    editsOf(name, then[name] ?? '', own.find((f) => f.name === name)?.content ?? ''),
  );
}

/** What is typed but not saved: from the last save to the files as typed. Undefined when all is saved. */
export function unsavedEdits(
  saved: PreviewFile[],
  typed: PreviewFile[],
): ChangesSince['edits'] | undefined {
  const edits = editsBetween(snapshot(saved, null, []).files, typed);
  return edits.length ? edits : undefined;
}

export function changesSince(
  then: Snapshot | null,
  files: PreviewFile[],
  error: Screen['error'],
  logs: string[],
): ChangesSince | undefined {
  if (!then) return undefined;

  // Their own code only: the coach's read-only files never change.
  const edits = editsBetween(then.files, files);

  const now = error?.message ?? null;
  const errorChange = now === then.error ? undefined : (now ?? 'cleared');

  // The console only grows while the app runs, so the lines after the snapshot's count are new output.
  const consoleNew = logs.slice(then.consoleCount);

  return { edits, ...(errorChange ? { error: errorChange } : {}), consoleNew };
}
