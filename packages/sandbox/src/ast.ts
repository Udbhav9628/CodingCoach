import * as acorn from 'acorn';
import MagicString from 'magic-string';

// Swap in a different set of data: replaces the initializer of each top-level
// `const`/`let` named in `values` with that value, leaving every other line of
// the learner's code exactly as written. Lets one line of logic be run against
// several cases (the children in a queue) without asking the learner to write
// it more than once. Returns null if the code doesn't parse; `missing` lists
// names that have no top-level declaration to swap into.
export function withValues(
  code: string,
  values: Record<string, string | number | boolean>,
): { code: string; missing: string[] } | null {
  let ast: acorn.Program;
  try {
    ast = acorn.parse(code, { ecmaVersion: 2022, sourceType: 'script' });
  } catch {
    return null;
  }
  const out = new MagicString(code);
  const found = new Set<string>();
  for (const stmt of ast.body) {
    if (stmt.type !== 'VariableDeclaration') continue;
    for (const d of stmt.declarations) {
      if (d.id?.type !== 'Identifier' || !d.init || !(d.id.name in values)) continue;
      out.overwrite(d.init.start, d.init.end, JSON.stringify(values[d.id.name]));
      found.add(d.id.name);
    }
  }
  return { code: out.toString(), missing: Object.keys(values).filter((k) => !found.has(k)) };
}

// withValues for a learner who picked their own names: each input is found by the
// value the task gave it, in a top-level declaration whose initializer is that
// bare literal, then swapped for the same input in `order`. A value held by no
// declaration, or by more than one, is left alone: guessing wrong would flag
// code that is fine. Returns null if the code doesn't parse; `found` lists the
// inputs that were swapped.
export function withInputs(
  code: string,
  facts: Record<string, string | number | boolean>,
  order: Record<string, string | number | boolean>,
): { code: string; found: string[] } | null {
  let ast: acorn.Program;
  try {
    ast = acorn.parse(code, { ecmaVersion: 2022, sourceType: 'script' });
  } catch {
    return null;
  }
  const holders = new Map<string, { start: number; end: number }[]>();
  for (const stmt of ast.body) {
    if (stmt.type !== 'VariableDeclaration') continue;
    for (const d of stmt.declarations) {
      const init = d.init;
      if (init?.type !== 'Literal') continue;
      const input = Object.keys(facts).find((k) => facts[k] === init.value);
      if (input) holders.set(input, [...(holders.get(input) ?? []), init]);
    }
  }
  const out = new MagicString(code);
  const found: string[] = [];
  for (const [input, spots] of holders) {
    if (spots.length !== 1) continue;
    out.overwrite(spots[0].start, spots[0].end, JSON.stringify(order[input]));
    found.push(input);
  }
  return { code: out.toString(), found };
}
