import type { SourceFix } from './sourceHints';

export interface CoachingIssue {
  what: string;
  why: string;
  nudge: string;
  /** Offered as a button beside the issue. */
  fix?: SourceFix;
}

export interface CheckResult {
  label: string;
  pass: boolean;
  /** The symptom, in plain English, for the coach to explain the failure with.
   *  Never the expected value — naming it hands over part of the answer. */
  detail?: string;
  /** Where to look next, said in place of the general "try it in the preview" when the page can
   *  look right and still fail (a typed-in number). */
  hint?: string;
}

export interface OrderSpec {
  file: string;
  list: Record<string, string | number | boolean>[];
  /** Said when none of the first order's values is found in the file to swap. */
  missing: string;
}

/** One result per label; a goal passes only if it passed for every order. */
export function mergeRuns(runs: CheckResult[][]): CheckResult[] {
  const out: CheckResult[] = [];
  for (const run of runs) {
    for (const r of run) {
      const seen = out.find((o) => o.label === r.label);
      if (!seen) out.push({ ...r });
      else if (seen.pass && !r.pass) Object.assign(seen, { pass: false, detail: r.detail });
    }
  }
  return out;
}
