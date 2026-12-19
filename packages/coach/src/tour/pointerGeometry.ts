import type { Rect } from './types';
import type { TourTarget } from '@coding-coach/content';

/** The coach's arrow cursor, drawn in a 24 by 24 box with its tip at (3, 2). */
export const CURSOR_PATH = 'M3 2l15.5 9.2-6.6 1.6 3.9 7.4-2.9 1.5-3.9-7.4L4 18.6z';

export function same(a: Rect | null, b: Rect | null) {
  if (!a || !b) return a === b;
  return (
    Math.abs(a.x - b.x) < 1 &&
    Math.abs(a.y - b.y) < 1 &&
    Math.abs(a.w - b.w) < 1 &&
    Math.abs(a.h - b.h) < 1
  );
}

/** The open file's name, as the workspace names its editor models. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const openFileOf = (editor: any): string =>
  editor?.getModel?.()?.uri?.path?.replace(/^\//, '') ?? '';

/** The lines a target rings, if they're in the file that's open now. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lineRangeOf(editor: any, at: TourTarget): [number, number] | null {
  if ('line' in at) {
    const n = lineNumberOf(editor, at.line);
    if (!n) return null;
    const end = at.through ? lineNumberOf(editor, at.through, n) : n;
    return [n, end || n];
  }
  if (!('lineNo' in at)) return null;
  // A number means nothing in another file: wait until theirs is open.
  if (openFileOf(editor) !== at.file) return null;
  const total: number = editor?.getModel?.()?.getLineCount() ?? 0;
  const a = Math.min(Math.max(1, at.lineNo), total);
  const b = Math.min(Math.max(a, at.toLine ?? a), total);
  return a ? [a, b] : null;
}

/** The columns of each piece a target names within its lines: a tour's `part` of a line it finds by text, or
 *  the `parts` of lines given by number (each one's first place in them). Empty when none is there. */
export function partRangesOf(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editor: any,
  at: TourTarget,
): { line: number; from: number; to: number }[] {
  const model = editor?.getModel?.();
  const find = (part: string, from: number, to: number) => {
    for (let line = from; line <= to; line++) {
      const i: number = (model?.getLineContent(line) ?? '').indexOf(part);
      if (i >= 0) return [{ line, from: i + 1, to: i + 1 + part.length }];
    }
    return [];
  };
  if ('line' in at) {
    if (at.parts?.length) {
      const r = lineRangeOf(editor, at);
      return r ? at.parts.flatMap((p) => find(p, r[0], r[1])) : [];
    }
    const line = at.part ? lineNumberOf(editor, at.line) : 0;
    return line ? find(at.part!, line, line) : [];
  }
  if (!('lineNo' in at) || !at.parts?.length) return [];
  const r = lineRangeOf(editor, at);
  return r ? at.parts.flatMap((p) => find(p, r[0], r[1])) : [];
}

/** The first line with `text` in it, from line `from` on; 0 when there is none. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lineNumberOf(editor: any, text: string, from = 1): number {
  // The editor can be briefly absent (a file switch, a layout change): no line then.
  const lines: string[] = editor?.getModel?.()?.getLinesContent() ?? [];
  const i = lines.findIndex((l, n) => n >= from - 1 && l.includes(text));
  return i + 1;
}

function domRect(el: Element | null): Rect | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width || r.height ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function editorSpot(editor: any, line: number, fromCol?: number, toCol?: number): Rect | null {
  const model = editor?.getModel();
  const dom = editor?.getDomNode();
  if (!model || !dom || line < 1) return null;
  const start = fromCol ?? Math.max(1, model.getLineFirstNonWhitespaceColumn(line));
  const end = toCol ?? model.getLineMaxColumn(line);
  const a = editor.getScrolledVisiblePosition({ lineNumber: line, column: start });
  const b = editor.getScrolledVisiblePosition({ lineNumber: line, column: end });
  if (!a) return null;
  const box = dom.getBoundingClientRect();
  // A line that wraps ends on a lower row: ring every row it takes, to the edge of the text.
  if (b && b.top > a.top) {
    const layout = editor.getLayoutInfo();
    const textLeft = layout.contentLeft;
    const textRight = layout.contentLeft + layout.contentWidth - layout.minimap.minimapWidth;
    return {
      x: box.left + Math.min(a.left, textLeft),
      y: box.top + a.top,
      w: textRight - Math.min(a.left, textLeft),
      h: b.top + b.height - a.top,
    };
  }
  return {
    x: box.left + a.left,
    y: box.top + a.top,
    w: Math.max(12, (b?.left ?? a.left) - a.left),
    h: a.height,
  };
}

/** Where the pointer goes: the rings it draws, the first one where its hand goes. Empty when there is
 *  nothing to point at. */
export function resolve(
  root: HTMLElement,
  at: TourTarget | undefined,
  typing: boolean,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editor: any,
  frames: { frame: HTMLIFrameElement | null; rect: Rect | null }[],
): Rect[] {
  const region = (name: string) => domRect(root.querySelector(`[data-tour="${name}"]`));
  const one = (r: Rect | null) => (r ? [r] : []);

  if (typing) {
    const pos = editor?.getPosition();
    const spot = pos && editorSpot(editor, pos.lineNumber, Math.max(1, pos.column - 1));
    return one(spot ? { ...spot, w: 12 } : region('editor'));
  }
  if (!at) return one(region('editor'));
  if ('region' in at) return one(region(at.region));
  if ('app' in at) {
    // The same words on every page on screen: theirs, and the goal page beside it.
    const rings = frames.flatMap(({ frame, rect }) => {
      const box = domRect(frame);
      return box && rect ? [{ ...rect, x: box.x + rect.x, y: box.y + rect.y }] : [];
    });
    return rings.length ? rings : one(region('browser'));
  }
  if ('line' in at || 'lineNo' in at) {
    const parts = partRangesOf(editor, at).flatMap((p) =>
      one(editorSpot(editor, p.line, p.from, p.to)),
    );
    if (parts.length) return parts;
    const r = lineRangeOf(editor, at);
    if (!r) return one(region('editor'));
    // A range: the box around every visible line in it.
    const spots: Rect[] = [];
    for (let n = r[0]; n <= r[1]; n++) {
      const spot = editorSpot(editor, n);
      if (spot) spots.push(spot);
    }
    if (!spots.length) return one(region('editor'));
    const x = Math.min(...spots.map((s) => s.x));
    const y = Math.min(...spots.map((s) => s.y));
    const right = Math.max(...spots.map((s) => s.x + s.w));
    const bottom = Math.max(...spots.map((s) => s.y + s.h));
    return [{ x, y, w: right - x, h: bottom - y }];
  }
  const file = `[data-tour-file="${CSS.escape(at.file)}"]`;
  const part = at.part && root.querySelector(`${file} [data-name-part="${CSS.escape(at.part)}"]`);
  return one(domRect(part || root.querySelector(file)) ?? region('explorer'));
}
