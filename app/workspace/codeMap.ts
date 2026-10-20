import * as acorn from 'acorn';
import * as walk from 'acorn-walk';

// By name, not real scope. A selector built at runtime, or a file that doesn't parse, returns nothing — an unresolvable line must never ring the wrong element.

type Node = any; // eslint-disable-line @typescript-eslint/no-explicit-any

export interface FileMap {
  /** line → selectors that line paints (transitively, for data lines) */
  selectorsForLine: (line: number) => string[];
}

const EMPTY: FileMap = {
  selectorsForLine: () => [],
};

function parse(code: string): Node | null {
  try {
    return acorn.parse(code, { ecmaVersion: 2022, sourceType: 'script', locations: true });
  } catch {
    return null;
  }
}

/** `document.querySelector("#x")` — only a literal selector counts. */
function literalSelector(node: Node): string | null {
  if (
    node?.type === 'CallExpression' &&
    node.callee?.type === 'MemberExpression' &&
    node.callee.object?.type === 'Identifier' &&
    node.callee.object.name === 'document' &&
    node.callee.property?.name === 'querySelector' &&
    node.arguments?.[0]?.type === 'Literal' &&
    typeof node.arguments[0].value === 'string'
  ) {
    return node.arguments[0].value;
  }
  return null;
}

/** Every identifier READ inside a node (not property names, not declared names). */
function readsIn(node: Node): Set<string> {
  const names = new Set<string>();
  if (!node) return names;
  walk.ancestor(node, {
    Identifier(id: Node, _state: unknown, ancestors: Node[]) {
      const parent = ancestors[ancestors.length - 2];
      if (parent?.type === 'MemberExpression' && parent.property === id && !parent.computed) return;
      if (parent?.type === 'Property' && parent.key === id && !parent.computed) return;
      names.add(id.name);
    },
  });
  return names;
}

function buildJsMap(code: string): FileMap | null {
  const ast = parse(code);
  if (!ast) return null;

  // name → identifiers its value is computed from (every def and re-assignment)
  const deps = new Map<string, Set<string>>();
  // paint statements: which selector, and which names they read
  const paints: { selector: string; reads: Set<string> }[] = [];
  // handler function name → selectors whose events call it
  const triggers = new Map<string, Set<string>>();
  // function name → [header line, last line]
  const functions = new Map<string, { start: number; end: number }>();

  // What sits on each line, innermost first: the smallest span wins.
  type LineInfo =
    | { kind: 'paint'; selector: string }
    | { kind: 'def'; name: string }
    | { kind: 'wire'; selector: string }
    | { kind: 'fn'; name: string };
  const lineInfo = new Map<number, { info: LineInfo; span: number }>();
  const claim = (from: number, to: number, info: LineInfo) => {
    const span = to - from;
    for (let l = from; l <= to; l++) {
      const prev = lineInfo.get(l);
      if (!prev || span <= prev.span) lineInfo.set(l, { info, span });
    }
  };
  const addDeps = (name: string, from: Set<string>) => {
    const set = deps.get(name) ?? new Set<string>();
    from.forEach((n) => n !== name && set.add(n));
    deps.set(name, set);
  };

  walk.ancestor(ast, {
    FunctionDeclaration(fn: Node) {
      if (!fn.id) return;
      functions.set(fn.id.name, { start: fn.loc.start.line, end: fn.loc.end.line });
      claim(fn.loc.start.line, fn.loc.start.line, { kind: 'fn', name: fn.id.name });
      // A helper's result depends on what its body reads — so `currency`, used
      // only inside `show()`, still reaches every row painted with `show(...)`.
      const params = new Set<string>(
        fn.params.filter((p: Node) => p.type === 'Identifier').map((p: Node) => p.name),
      );
      const reads = readsIn(fn.body);
      params.forEach((p) => reads.delete(p));
      addDeps(fn.id.name, reads);
    },

    VariableDeclaration(decl: Node) {
      for (const d of decl.declarations) {
        if (d.id?.type !== 'Identifier') continue;
        addDeps(d.id.name, readsIn(d.init));
        claim(decl.loc.start.line, decl.loc.end.line, { kind: 'def', name: d.id.name });
      }
    },

    ExpressionStatement(stmt: Node) {
      const e = stmt.expression;

      if (e?.type === 'AssignmentExpression' && e.left?.type === 'Identifier') {
        const from = readsIn(e.right);
        if (e.operator !== '=') from.add(e.left.name);
        addDeps(e.left.name, from);
        claim(stmt.loc.start.line, stmt.loc.end.line, { kind: 'def', name: e.left.name });
        return;
      }

      // document.querySelector("#x").textContent = …   (or .disabled, .value …)
      if (e?.type === 'AssignmentExpression' && e.left?.type === 'MemberExpression') {
        const selector = literalSelector(e.left.object);
        if (selector) {
          paints.push({ selector, reads: readsIn(e.right) });
          claim(stmt.loc.start.line, stmt.loc.end.line, { kind: 'paint', selector });
        }
        return;
      }

      // show("subtotal", subtotal): the pair's helper paints the spot with that id
      if (
        e?.type === 'CallExpression' &&
        e.callee?.type === 'Identifier' &&
        e.callee.name === 'show' &&
        e.arguments?.[0]?.type === 'Literal' &&
        typeof e.arguments[0].value === 'string'
      ) {
        const selector = `#${e.arguments[0].value}`;
        paints.push({ selector, reads: readsIn(e.arguments[1]) });
        claim(stmt.loc.start.line, stmt.loc.end.line, { kind: 'paint', selector });
        return;
      }

      if (
        e?.type === 'CallExpression' &&
        e.callee?.type === 'MemberExpression' &&
        e.callee.property?.name === 'addEventListener'
      ) {
        const selector = literalSelector(e.callee.object);
        const handler = e.arguments?.[1];
        if (selector) {
          claim(stmt.loc.start.line, stmt.loc.end.line, { kind: 'wire', selector });
          if (handler?.type === 'Identifier') {
            const set = triggers.get(handler.name) ?? new Set<string>();
            set.add(selector);
            triggers.set(handler.name, set);
          }
        }
      }
    },
  });

  // Every selector a name eventually reaches — `price` → subtotal → total → toPay.
  // Breadth-first over the dependency graph, so a cycle (`a` from `b`, `b` from
  // `a`) terminates and every answer is complete rather than cut short mid-walk.
  const reachCache = new Map<string, string[]>();
  const reach = (name: string): string[] => {
    const cached = reachCache.get(name);
    if (cached) return cached;
    const names = new Set<string>([name]);
    const queue = [name];
    while (queue.length) {
      const current = queue.shift()!;
      for (const [other, from] of deps) {
        if (from.has(current) && !names.has(other)) {
          names.add(other);
          queue.push(other);
        }
      }
    }
    const out = new Set<string>();
    for (const p of paints) {
      for (const n of names) if (p.reads.has(n)) out.add(p.selector);
    }
    const list = [...out];
    reachCache.set(name, list);
    return list;
  };

  const selectorsForLine = (line: number): string[] => {
    const hit = lineInfo.get(line)?.info;
    if (!hit) return [];
    if (hit.kind === 'paint' || hit.kind === 'wire') return [hit.selector];
    if (hit.kind === 'def') return reach(hit.name);
    // A function header rings what triggers it and everything its body paints.
    const fn = functions.get(hit.name);
    const out = new Set<string>(triggers.get(hit.name) ?? []);
    if (fn) {
      for (let l = fn.start + 1; l <= fn.end; l++) {
        const inner = lineInfo.get(l)?.info;
        if (!inner || inner.kind === 'fn') continue;
        const list = inner.kind === 'def' ? reach(inner.name) : [inner.selector];
        list.forEach((s) => out.add(s));
      }
    }
    return [...out];
  };

  return { selectorsForLine };
}

// A tag's own line: its id if it has one, otherwise its first class.

function buildHtmlMap(code: string): FileMap {
  const lines = code.split('\n');
  const perLine = lines.map((text) => {
    const id = text.match(/\bid="([^"\s]+)"/);
    if (id) return [`#${id[1]}`];
    const cls = text.match(/<[a-z][^>]*\bclass="([^"]+)"/i);
    if (cls) return [`.${cls[1].trim().split(/\s+/)[0]}`];
    return [];
  });
  return {
    selectorsForLine: (line) => perLine[line - 1] ?? [],
  };
}

// Every line of a rule maps to that rule's selectors, with interaction states
// stripped (`#add:hover` rings `#add` — the element, not a state it's not in).

function buildCssMap(code: string): FileMap {
  const lines = code.split('\n');
  const perLine: string[][] = lines.map(() => []);
  let pending: { start: number; text: string } | null = null;
  let open: { start: number; selectors: string[] } | null = null;

  lines.forEach((text, i) => {
    if (open) {
      if (text.includes('}')) {
        for (let l = open.start; l <= i; l++) perLine[l] = open.selectors;
        open = null;
      }
      return;
    }
    const brace = text.indexOf('{');
    if (brace === -1) {
      if (text.trim())
        pending = { start: pending?.start ?? i, text: (pending?.text ?? '') + ' ' + text };
      return;
    }
    const raw = ((pending?.text ?? '') + ' ' + text.slice(0, brace)).trim();
    const start = pending?.start ?? i;
    pending = null;

    const selectors = raw.startsWith('@')
      ? []
      : raw
          .split(',')
          .map((s) =>
            s
              .trim()
              .replace(/::?[a-z-]+(\([^)]*\))?/gi, '')
              .trim(),
          )
          .filter((s) => s && s !== ':root' && s !== 'html');

    if (text.includes('}', brace)) {
      for (let l = start; l <= i; l++) perLine[l] = selectors;
    } else {
      open = { start, selectors };
    }
  });

  return {
    selectorsForLine: (line) => perLine[line - 1] ?? [],
  };
}

export function buildFileMap(language: string, code: string): FileMap | null {
  if (language === 'html') return buildHtmlMap(code);
  if (language === 'css') return buildCssMap(code);
  if (language === 'javascript') return buildJsMap(code);
  return EMPTY;
}
