import type { PreviewFile } from './previewRuntime';
import { VOID_TAGS } from './constants';

export interface KeepLine {
  /** How a hint names it, e.g. "the price". */
  name: string;
  /** Text only this line has, matched ignoring case. Finding it means the line is still there. */
  mark: string;
  /** The authored line, put back as-is when it is gone. */
  line: string;
}

/** The starter lines one file must keep, in file order. */
export interface FileKeep {
  lines: KeepLine[];
  /** Text of the lines the exercise asks the learner to add in this file. They are uncommented
   *  along with the starter, and never mistaken for a starter line the learner reworded. */
  added?: string[];
  /** What a hint calls the element that holds the lines, e.g. "card". Default "file". */
  called?: string;
}

/** A project's starter: the lines each file must keep, and the check that fails when one is not on
 *  the page, so a repair is only offered for the failure it explains. */
export interface StarterKeep {
  check: string;
  files: Record<string, FileKeep>;
}

/** What `repairFile` changed, so a hint can say it in words. */
export interface StarterRepair {
  content: string;
  /** The lines that were commented out, 1-based in the learner's file, and the kind of comment. */
  commented: { first: number; last: number; style: CommentStyle } | null;
  /** A comment hid a line the learner was asked to add. */
  addedHidden: boolean;
  /** A starter line itself was hidden, gone, moved or retagged, not only the learner's own line. */
  starterLost: boolean;
  missing: string[];
  moved: string[];
  retagged: { name: string; from: string; to: string }[];
  /** The tag that holds the lines, when the file has one. */
  container: string | null;
}

type Language = PreviewFile['language'];

// An HTML tag comment, a block comment or a line comment. JS has both of the last two, so the style comes from the comment.
export type CommentStyle = 'tag' | 'block' | 'line';

interface Line {
  text: string;
  /** Which keep line this is, once found. */
  key?: number;
}

// An unclosed comment hides the rest of the file, as it does in the browser. A run of JS line
// comments is one comment, because the editor's shortcut comments a block line by line.
const COMMENTS: Record<Language, RegExp> = {
  html: /<!--[\s\S]*?(?:-->|(?![\s\S]))/g,
  css: /\/\*[\s\S]*?(?:\*\/|(?![\s\S]))/g,
  javascript: /\/\*[\s\S]*?(?:\*\/|(?![\s\S]))|(?:^[ \t]*\/\/[^\n]*(?:\n|$))+/gm,
};

const styleOf = (comment: string): CommentStyle =>
  comment.startsWith('<!--') ? 'tag' : comment.startsWith('/*') ? 'block' : 'line';

const has = (text: string, needle: string) => text.toLowerCase().includes(needle.toLowerCase());
const firstTag = (text: string) => /<([a-zA-Z][a-zA-Z0-9]*)/.exec(text)?.[1].toLowerCase();
const indentOf = (text: string) => /^\s*/.exec(text)?.[0] ?? '';
const lineOf = (source: string, index: number) => source.slice(0, index).split('\n').length;

/** Takes off the comment marks and nothing else. One space goes on each side, because the
 *  editor's comment shortcut adds one. */
function uncomment(comment: string): string {
  if (!comment.startsWith('<!--') && !comment.startsWith('/*'))
    return comment.replace(/^([ \t]*)\/\/ ?/gm, '$1');
  let body = comment.slice(comment.startsWith('<!--') ? 4 : 2);
  const close = comment.startsWith('<!--') ? '-->' : '*/';
  if (body.endsWith(close)) body = body.slice(0, -close.length);
  if (body.startsWith(' ')) body = body.slice(1);
  if (body.endsWith(' ')) body = body.slice(0, -1);
  return body;
}

/** Puts a file's starter lines back: it uncomments them, puts deleted ones back, and in HTML moves
 *  stray ones back inside their container and swaps a changed tag back. It never deletes a line,
 *  and an HTML line the learner reworded counts as kept, so their own lines and edits survive.
 *  Null when nothing needs repairing. */
export function repairFile(
  file: { content: string; language: Language },
  keep: FileKeep,
): StarterRepair | null {
  const kept = keep.lines;
  if (!kept.length) return null;
  const source = file.content;
  const html = file.language === 'html';
  const added = keep.added ?? [];
  const pattern = COMMENTS[file.language];

  const wanted = [...kept.map((k) => k.mark), ...added];
  const comments = [...source.matchAll(pattern)].filter((m) => wanted.some((w) => has(m[0], w)));
  let content = source;
  for (const m of [...comments].reverse())
    content = content.slice(0, m.index) + uncomment(m[0]) + content.slice(m.index + m[0].length);
  const lastComment = comments.at(-1);
  const commented = lastComment
    ? {
        first: lineOf(source, comments[0].index),
        last: lineOf(source, lastComment.index + lastComment[0].trimEnd().length - 1),
        style: styleOf(comments[0][0]),
      }
    : null;
  const visible = source.replace(pattern, '');
  const addedHidden = added.some((a) => !has(visible, a) && has(source, a));
  const keepHidden = kept.some((k) => !has(visible, k.mark) && has(source, k.mark));

  const closeAt = html ? kept.findIndex((k) => /^<\/[a-z][a-z0-9]*>$/i.test(k.mark)) : -1;
  const container = closeAt >= 0 ? kept[closeAt].mark.slice(2, -1).toLowerCase() : null;
  const open = container ? kept.findIndex((k) => k.mark.toLowerCase() === `<${container}`) : -1;
  const close = open >= 0 ? closeAt : -1;
  const base = { commented, addedHidden, container, moved: [], retagged: [] };

  if (!kept.some((k) => has(content, k.mark))) {
    const at = close < 0 ? kept.length : close;
    const own = content.trim() ? `${content.trim()}\n` : '';
    return {
      ...base,
      starterLost: true,
      content: [...kept.slice(0, at), { line: own }, ...kept.slice(at)].map((k) => k.line).join(''),
      missing: kept.map((k) => k.name),
    };
  }

  const lines: Line[] = content.split('\n').map((text) => ({ text }));
  const inside = (i: number) => i > open && i < close;
  const isAdded = (line: Line) => added.some((a) => has(line.text, a));
  const pos = (i: number) => lines.findIndex((l) => l.key === i);
  const located = (from: number, step: 1 | -1) => {
    for (let j = from; j >= 0 && j < kept.length; j += step) if (pos(j) >= 0) return j;
    return -1;
  };
  /** The last line of a keep line that spans lines: an HTML element whose closing tag sits further
   *  down, or a CSS/JS block that closes its own braces. A container's opening tag is one line,
   *  since its closing tag belongs to everything inside it. */
  const blockEnd = (j: number) => {
    const at = pos(j);
    if (j === open) return at;
    if (html) {
      const tag = firstTag(lines[at].text);
      if (!tag || VOID_TAGS.has(tag) || has(lines[at].text, `</${tag}`)) return at;
      const end = lines.findIndex((l, n) => n > at && has(l.text, `</${tag}`));
      return end < 0 ? at : end;
    }
    let depth = 0;
    for (let n = at; n < lines.length; n++) {
      depth += (lines[n].text.match(/{/g)?.length ?? 0) - (lines[n].text.match(/}/g)?.length ?? 0);
      if (depth <= 0) return n;
    }
    return at;
  };

  kept.forEach((k, i) => {
    const free = (l: Line) => l.key === undefined && has(l.text, k.mark);
    const at = i === close ? lines.findLastIndex(free) : lines.findIndex(free);
    if (at >= 0) lines[at].key = i;
  });

  // An HTML starter line whose words the learner changed is still that line: it is the element
  // sitting in its place, between the neighbours that are still found.
  if (html)
    kept.forEach((k, i) => {
      if (i === open || i === close || pos(i) >= 0) return;
      const before = located(i - 1, -1);
      const after = located(i + 1, 1);
      const from = before < 0 ? 0 : blockEnd(before) + 1;
      const to = after < 0 ? lines.length : pos(after);
      const slot = lines
        .slice(from, to)
        .filter((l) => l.key === undefined && /^\s*<[a-zA-Z]/.test(l.text) && !isAdded(l));
      const pick =
        slot.find((l) => firstTag(l.text) === firstTag(k.line)) ??
        (slot.length === 1 ? slot[0] : undefined);
      if (pick) pick.key = i;
    });

  const moved: string[] = [];
  const strays = new Map<number, Line>();
  kept.forEach((k, i) => {
    const at = pos(i);
    const start = pos(open);
    const end = pos(close);
    if (!inside(i) || at < 0 || !((start >= 0 && at < start) || (end >= 0 && at > end))) return;
    const [line] = lines.splice(at, 1);
    strays.set(i, { text: indentOf(k.line) + line.text.trim(), key: i });
    moved.push(k.name);
  });

  const missing: string[] = [];
  kept.forEach((k, i) => {
    if (pos(i) >= 0) return;
    const stray = strays.get(i);
    const add = stray
      ? [stray]
      : k.line
          .replace(/\n$/, '')
          .split('\n')
          .map((text, n) => ({ text, key: n === 0 ? i : undefined }));
    if (!stray) missing.push(k.name);
    let at: number;
    if (i === close) {
      // The container closes after everything that belongs in it, the learner's own lines
      // included: the last non-blank line before whatever the starter has after it.
      const start = pos(open);
      const next = located(i + 1, 1);
      const limit = next < 0 ? lines.length : pos(next);
      const ends = kept.map((_, j) => (inside(j) && pos(j) >= 0 ? blockEnd(j) : -1));
      const last = lines.findLastIndex((l, n) => n > start && n < limit && l.text.trim() !== '');
      at = Math.max(start, last, ...ends) + 1;
    } else {
      const before = located(i - 1, -1);
      const after = located(i + 1, 1);
      at = before >= 0 ? blockEnd(before) + 1 : after >= 0 ? pos(after) : lines.length;
    }
    lines.splice(at, 0, ...add);
  });

  const retagged: StarterRepair['retagged'] = [];
  if (html)
    kept.forEach((k, i) => {
      if (i === open || i === close) return;
      const at = pos(i);
      const from = firstTag(lines[at].text);
      const to = firstTag(k.line);
      if (!from || !to || from === to) return;
      lines[at].text = lines[at].text.replace(new RegExp(`<${from}\\b`, 'i'), `<${to}`);
      const end = lines.findIndex((l, n) => n >= at && has(l.text, `</${from}>`));
      if (end >= 0)
        lines[end].text = lines[end].text.replace(new RegExp(`</${from}>`, 'i'), `</${to}>`);
      retagged.push({ name: k.name, from, to });
    });

  if (!commented && !missing.length && !moved.length && !retagged.length) return null;
  return {
    ...base,
    starterLost: keepHidden || !!missing.length || !!moved.length || !!retagged.length,
    content: lines.map((l) => l.text).join('\n'),
    missing,
    moved,
    retagged,
  };
}
