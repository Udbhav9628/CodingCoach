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

export function changesSince(
  then: Snapshot | null,
  files: PreviewFile[],
  error: Screen['error'],
  logs: string[],
): ChangesSince | undefined {
  if (!then) return undefined;

  // Their own code only: the coach's read-only files never change. A file they made or deleted since
  // counts too, as all lines added or all removed.
  const own = files.filter((f) => !f.readOnly);
  const names = [...new Set([...Object.keys(then.files), ...own.map((f) => f.name)])];
  const edits = names.flatMap((name) =>
    editsOf(name, then.files[name] ?? '', own.find((f) => f.name === name)?.content ?? ''),
  );

  const now = error?.message ?? null;
  const errorChange = now === then.error ? undefined : (now ?? 'cleared');

  // The console only grows while the app runs, so the lines after the snapshot's count are new output.
  const consoleNew = logs.slice(then.consoleCount);

  return { edits, ...(errorChange ? { error: errorChange } : {}), consoleNew };
}
