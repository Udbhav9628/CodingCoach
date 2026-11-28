import type { Rect } from './types';
import type { TourTarget } from '@coding-coach/content';

export function arc(a: Rect, b: Rect) {
  const x1 = a.x + a.w,
    y1 = a.y + a.h / 2;
  const x2 = b.x,
    y2 = b.y + b.h / 2;
  const mx = (x1 + x2) / 2,
    my = Math.min(y1, y2) - 60;
  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
}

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
    return n ? [n, n] : null;
  }
  if (!('lineNo' in at)) return null;
  // A number means nothing in another file: wait until theirs is open.
  if (openFileOf(editor) !== at.file) return null;
  const total: number = editor?.getModel?.()?.getLineCount() ?? 0;
  const a = Math.min(Math.max(1, at.lineNo), total);
  const b = Math.min(Math.max(a, at.toLine ?? a), total);
  return a ? [a, b] : null;
}

/** The columns of `part` within its line, when a target names one. */
export function partRangeOf(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editor: any,
  at: TourTarget,
): { line: number; from: number; to: number } | null {
  if (!('line' in at) || !at.part) return null;
  const line = lineNumberOf(editor, at.line);
  const text: string = line ? (editor?.getModel?.()?.getLineContent(line) ?? '') : '';
  const i = text.indexOf(at.part);
  return i < 0 ? null : { line, from: i + 1, to: i + 1 + at.part.length };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lineNumberOf(editor: any, text: string): number {
  // The editor can be briefly absent (a file switch, a layout change): no line then.
  const lines: string[] = editor?.getModel?.()?.getLinesContent() ?? [];
  return lines.findIndex((l) => l.includes(text)) + 1;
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

export function resolve(
  root: HTMLElement,
  at: TourTarget | undefined,
  typing: boolean,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editor: any,
  frame: HTMLIFrameElement | null,
  appRect: { selector: string; rect: Rect | null } | null,
): Rect | null {
  const region = (name: string) => domRect(root.querySelector(`[data-tour="${name}"]`));

  if (typing) {
    const pos = editor?.getPosition();
    const spot = pos && editorSpot(editor, pos.lineNumber, Math.max(1, pos.column - 1));
    return spot ? { ...spot, w: 12 } : region('editor');
  }
  if (!at) return region('editor');
  if ('region' in at) return region(at.region);
  if ('app' in at) {
    const frameBox = domRect(frame);
    if (frameBox && appRect?.selector === at.app && appRect.rect) {
      return { ...appRect.rect, x: frameBox.x + appRect.rect.x, y: frameBox.y + appRect.rect.y };
    }
    return region('browser');
  }
  if ('line' in at || 'lineNo' in at) {
    const part = partRangeOf(editor, at);
    if (part) return editorSpot(editor, part.line, part.from, part.to) ?? region('editor');
    const r = lineRangeOf(editor, at);
    if (!r) return region('editor');
    // A range: the box around every visible line in it.
    const spots: Rect[] = [];
    for (let n = r[0]; n <= r[1]; n++) {
      const spot = editorSpot(editor, n);
      if (spot) spots.push(spot);
    }
    if (!spots.length) return region('editor');
    const x = Math.min(...spots.map((s) => s.x));
    const y = Math.min(...spots.map((s) => s.y));
    const right = Math.max(...spots.map((s) => s.x + s.w));
    const bottom = Math.max(...spots.map((s) => s.y + s.h));
    return { x, y, w: right - x, h: bottom - y };
  }
  const file = `[data-tour-file="${CSS.escape(at.file)}"]`;
  const part = at.part && root.querySelector(`${file} [data-name-part="${CSS.escape(at.part)}"]`);
  return domRect(part || root.querySelector(file)) ?? region('explorer');
}
