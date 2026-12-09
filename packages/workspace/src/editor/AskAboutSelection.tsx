'use client';

import { useEffect, useState, type RefObject } from 'react';
import { FOCUS_RING } from '@coding-coach/ui';
import { ATTACHED_MAX_CHARS, ATTACHED_MAX_LINES, type AttachedCode } from '@coding-coach/ai';

interface Props {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editorRef: RefObject<any>;
  /** Bumped when the editor mounts, so the listeners attach to it. */
  editorReady: number;
  enabled: boolean;
  onAsk: (lines: AttachedCode) => void;
}

/** The button's height in px, to know whether it fits above a selection. */
const BUTTON_HEIGHT = 28;

interface Spot {
  top: number;
  left: number;
}

/** A small "Ask coach" button that floats above the lines the learner selects. Pressing it attaches
 *  those whole lines to their next question. */
export function AskAboutSelection({ editorRef, editorReady, enabled, onAsk }: Props) {
  const [spot, setSpot] = useState<Spot | null>(null);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !enabled) return;

    const place = () => {
      const sel = editor.getSelection();
      const model = editor.getModel();
      // Selecting only blanks is not asking about anything.
      if (!sel || sel.isEmpty() || !model?.getValueInRange(sel).trim()) return setSpot(null);
      const at = editor.getScrolledVisiblePosition(sel.getStartPosition());
      const end = editor.getScrolledVisiblePosition(sel.getEndPosition());
      // Scrolled out of view: nothing to float over.
      if (!at || !end || at.top < -at.height) return setSpot(null);
      // Above the selection, or below it when the first line is too near the top to leave room.
      const above = at.top - BUTTON_HEIGHT - 4;
      setSpot({
        top: above >= 0 ? above : end.top + end.height + 4,
        left: Math.max(4, at.left),
      });
    };

    const subs = [
      editor.onDidChangeCursorSelection(place),
      editor.onDidScrollChange(place),
      editor.onDidChangeModel(() => setSpot(null)),
    ];
    return () => subs.forEach((s: { dispose: () => void }) => s.dispose());
  }, [editorRef, editorReady, enabled]);

  const ask = () => {
    const editor = editorRef.current;
    const sel = editor?.getSelection();
    const model = editor?.getModel();
    if (!sel || sel.isEmpty() || !model) return;
    const from = sel.startLineNumber;
    // Dragging down to the start of the next line doesn't mean that line.
    const picked =
      sel.endColumn === 1 && sel.endLineNumber > from ? sel.endLineNumber - 1 : sel.endLineNumber;
    const to = Math.min(picked, from + ATTACHED_MAX_LINES - 1);
    let code = '';
    let last = from;
    for (let l = from; l <= to; l++) {
      const next = `${code ? code + '\n' : ''}${model.getLineContent(l)}`;
      if (next.length > ATTACHED_MAX_CHARS) break;
      code = next;
      last = l;
    }
    if (!code.trim()) return;
    const file = model.uri.path.replace(/^\//, '');
    onAsk({ file, from, to: last, code });
  };

  if (!enabled || !spot) return null;
  return (
    <button
      type="button"
      // Keep the editor's focus and selection while pressing.
      onMouseDown={(e) => e.preventDefault()}
      onClick={ask}
      style={{ top: spot.top, left: spot.left }}
      className={`absolute z-10 rounded-input border border-code-line bg-code-hover px-2 py-1 text-caption text-code-text shadow-dropdown transition-colors hover:bg-code-bg ${FOCUS_RING}`}
    >
      Ask coach
    </button>
  );
}
