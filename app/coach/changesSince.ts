import type { PreviewFile } from '@/app/workspace/previewRuntime';
import type { CheckResult } from '@/app/workspace/checks';
import type { ChangesSince, CoachHelpRequest } from '@/app/ai/types';

// "I tried it, still stuck" only means something if the coach can see what they
// tried. Rather than log every keystroke, the workspace keeps one snapshot of
// the screen at each ask and compares it with now at the next one.

export interface Snapshot {
  files: Record<string, string>;
  goals: CheckResult[];
  error: string | null;
  consoleCount: number;
}

const MAX_EDITS = 6;
const MAX_LINES = 8;
const LINE_CAP = 200;

export function snapshot(
  files: PreviewFile[],
  goals: CheckResult[],
  error: CoachHelpRequest['error'],
  logs: string[],
): Snapshot {
  return {
    files: Object.fromEntries(files.map((f) => [f.name, f.content])),
    goals,
    error: error?.message ?? null,
    consoleCount: logs.length,
  };
}

/** Each separate edit in a file: lines that match are kept, and every run of
 *  differing lines becomes one edit (what was there, what is there now). A
 *  longest-common-subsequence match on lines, which is cheap for files this size. */
function editsOf(file: string, before: string, after: string): ChangesSince['edits'] {
  if (before === after) return [];
  const a = before.split('\n');
  const b = after.split('\n');
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);

  const cut = (lines: string[]) => lines.slice(0, MAX_LINES).map((l) => l.slice(0, LINE_CAP));
  const edits: ChangesSince['edits'] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    const at = j + 1;
    const removed: string[] = [];
    const added: string[] = [];
    while ((i < a.length || j < b.length) && !(i < a.length && j < b.length && a[i] === b[j])) {
      if (j >= b.length || (i < a.length && lcs[i + 1][j] >= lcs[i][j + 1])) removed.push(a[i++]);
      else added.push(b[j++]);
    }
    edits.push({ file, line: at, removed: cut(removed), added: cut(added) });
  }
  return edits;
}

/** What moved between `then` and now, or null if there is no earlier snapshot. */
export function changesSince(
  then: Snapshot | null,
  files: PreviewFile[],
  goals: CheckResult[],
  error: CoachHelpRequest['error'],
  logs: string[],
): ChangesSince | null {
  if (!then) return null;

  // Their own code only: the page and styles are the coach's and read-only.
  const edits = files
    .filter((f) => !f.readOnly && f.name in then.files)
    .flatMap((f) => editsOf(f.name, then.files[f.name], f.content))
    .slice(0, MAX_EDITS);

  const before = new Map(then.goals.map((g) => [g.label, g.pass]));
  const goalChanges = goals
    .filter((g) => before.has(g.label) && before.get(g.label) !== g.pass)
    .map((g) => ({ label: g.label, now: g.pass ? ('working' as const) : ('broken' as const) }));

  const now = error?.message ?? null;
  const errorChange = now === then.error ? undefined : (now ?? 'cleared');

  // The console only grows while the app runs, so new lines are new output.
  const consoleNew = logs
    .slice(then.consoleCount)
    .slice(-5)
    .map((l) => l.slice(0, LINE_CAP));

  return { edits, goals: goalChanges, ...(errorChange ? { error: errorChange } : {}), consoleNew };
}
