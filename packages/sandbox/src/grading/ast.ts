import * as acorn from 'acorn';
import MagicString from 'magic-string';

// Inputs are found by value, since the learner picks the names. A value held by no declaration, or by
// more than one, is left alone: guessing wrong would flag code that is fine.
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
