// What the coach waits for while the learner edits their own file. Read from the source text, so it works on
// a half-typed page.

export function sourceHolds(source: string, rule: { has?: string; lacks?: string }): boolean {
  if (rule.has !== undefined && !source.includes(rule.has)) return false;
  if (rule.lacks !== undefined && source.includes(rule.lacks)) return false;
  return true;
}
