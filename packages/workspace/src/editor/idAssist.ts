// Suggests page ids inside querySelector / getElementById only. Never JavaScript: not variable names, not keywords, not values.

import type { PreviewFile } from '@coding-coach/sandbox';

export interface PageId {
  id: string;
  /** What the spot is, in words: authored, or read off the page. */
  about: string;
}

export function pageIds(files: PreviewFile[], authored?: Record<string, string>): PageId[] {
  const out: PageId[] = [];
  for (const f of files) {
    if (f.language !== 'html') continue;
    const re = /<(\w+)([^>]*?)\sid="([^"]+)"[^>]*>/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(f.content))) {
      const [, tag, , id] = m;
      if (out.some((p) => p.id === id)) continue;
      out.push({ id, about: authored?.[id] ?? guessAbout(f.content, m.index, tag) });
    }
  }
  return out;
}

// "Subtotal" for <span>Subtotal</span><span id="subtotal">; else the tag.
function guessAbout(html: string, at: number, tag: string): string {
  const before = html.slice(Math.max(0, at - 120), at);
  const label = before.match(/>([^<>]{2,40})<\/\w+>\s*$/);
  if (label) return `the ${label[1].trim()} row`;
  return `a <${tag}> on the page`;
}

interface SelectorUse {
  line: number;
  /** 1-based columns of the text between the quotes. */
  start: number;
  end: number;
  text: string;
}

export function selectorUses(code: string): SelectorUse[] {
  const out: SelectorUse[] = [];
  code.split('\n').forEach((lineText, i) => {
    const re = /(querySelector|getElementById)\(\s*(["'`])([^"'`]*)\2/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(lineText))) {
      const at = m.index + m[0].length - 1 - m[3].length; // 0-based, just after the opening quote
      // getElementById takes a bare id: read it as the #id it means.
      const text = m[1] === 'getElementById' ? '#' + m[3] : m[3];
      out.push({ line: i + 1, start: at + 1, end: at + 1 + m[3].length, text });
    }
  });
  return out;
}

export interface IdProblem {
  use: SelectorUse;
  message: string;
  /** What to put between the quotes instead, when there's one clear answer. */
  fix?: string;
}

export function idProblems(code: string, ids: PageId[], html: string): IdProblem[] {
  if (!ids.length) return [];
  const names = ids.map((p) => p.id);
  const uses = selectorUses(code);
  const used = uses.map((u) => u.text.trim().replace(/^[#.]/, ''));
  const problems: IdProblem[] = [];
  for (const use of uses) {
    const raw = use.text;
    const text = raw.trim();
    if (!text) continue;
    if (text !== raw && names.includes(text.replace(/^#/, ''))) {
      problems.push({
        use,
        message: `There's a space inside the quotes. Ids have no spaces: "${text}".`,
        fix: byId(use, text),
      });
      continue;
    }
    // Anything fancier than one plain #id / .class / tag is left alone.
    if (!/^[#.]?[\w-]+$/.test(text)) continue;
    if (text.startsWith('#')) {
      const id = text.slice(1);
      if (names.includes(id)) continue;
      const guess = closest(id, names, used);
      problems.push({
        use,
        message:
          `There's no element with id "${id}" in index.html, so this finds nothing.` +
          (guess ? ` Did you mean "#${guess}"?` : ' Check the ids in index.html.'),
        fix: guess ? byId(use, '#' + guess) : undefined,
      });
      continue;
    }
    if (text.startsWith('.')) {
      const name = text.slice(1);
      const isClass = new RegExp(`class="[^"]*\\b${name}\\b`).test(html);
      if (!isClass && names.includes(name)) {
        problems.push({
          use,
          message: `"${name}" is an id, and an id starts with #, not a dot: "#${name}".`,
          fix: '#' + name,
        });
      }
      continue;
    }
    // A bare word: fine if it's a tag on the page, wrong if it's one of the ids.
    if (names.includes(text) && !new RegExp(`<${text}[\\s>]`).test(html)) {
      problems.push({
        use,
        message: `To find the element with id "${text}", start with a #: "#${text}".`,
        fix: '#' + text,
      });
    }
  }
  return problems;
}

// getElementById's text is shown as #id, but written without the #.
function byId(use: SelectorUse, selector: string): string {
  const inQuotes = use.end - use.start;
  return use.text.startsWith('#') && inQuotes === use.text.length - 1
    ? selector.replace(/^#/, '')
    : selector;
}

export function closest(typed: string, ids: string[], used: string[] = []): string | null {
  const lower = typed.toLowerCase();
  const exactCase = ids.find((i) => i.toLowerCase() === lower);
  if (exactCase) return exactCase;
  const words = (s: string) =>
    s
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .toLowerCase()
      .split(/[\s_-]+/)
      .filter(Boolean);
  const tw = words(typed);
  let best: { id: string; score: number } | null = null;
  for (const id of ids) {
    const d = distance(lower, id.toLowerCase());
    // Same word, or the same start of one (savings / saved).
    const shared = words(id).filter((w) =>
      tw.some(
        (t) => t === w || (t.length >= 4 && w.length >= 4 && t.slice(0, 3) === w.slice(0, 3)),
      ),
    ).length;
    let score = shared * 3 - d;
    if (d <= 2) score += 4; // a typo
    if (shared && words(id).length === tw.length) score += 2; // same shape: oldPrice ~ fullPrice
    if (used.includes(id)) score -= 2;
    if (shared === 0 && d > 2) continue;
    if (!best || score > best.score) best = { id, score };
  }
  return best?.id ?? null;
}

function distance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
  return dp[a.length][b.length];
}

export function explainNullError(message: string, lineText: string | undefined): string | null {
  if (!/null|undefined/.test(message) || !/textContent|hidden|innerText|value/.test(message))
    return null;
  const sel = lineText?.match(/(?:querySelector|getElementById)\(\s*["'`]([^"'`]*)["'`]/);
  if (!sel) return null;
  return `This line looks for "${sel[1]}", but nothing on the page matches it, so there's nothing to put the value on.`;
}
