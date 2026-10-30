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
