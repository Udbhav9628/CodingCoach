import { VOID_TAGS } from '@coding-coach/sandbox';

// Watches for a lone `>` landing in the model: `onDidType` isn't fired by every keyboard path.
// The tour replaces whole files, never a single character, so it is unaffected.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function autoCloseTags(editor: any) {
  let closing = false;
  editor.onDidChangeModelContent(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (event: any) => {
      const model = editor.getModel();
      const [change] = event.changes;
      if (
        closing ||
        event.isFlush ||
        event.isUndoing ||
        event.isRedoing ||
        event.changes.length !== 1 ||
        change.text !== '>' ||
        change.rangeLength !== 0 ||
        model?.getLanguageId() !== 'html'
      ) {
        return;
      }
      const line = change.range.startLineNumber;
      const column = change.range.startColumn + 1;
      const before = model.getLineContent(line).slice(0, column - 1);
      const name = before.match(/<([a-zA-Z][a-zA-Z0-9]*)(?:\s[^<>]*)?>$/)?.[1]?.toLowerCase();
      if (!name || before.endsWith('/>') || VOID_TAGS.has(name)) return;
      closing = true;
      editor.executeEdits(
        'auto-close-tag',
        [
          {
            range: {
              startLineNumber: line,
              startColumn: column,
              endLineNumber: line,
              endColumn: column,
            },
            text: `</${name}>`,
          },
        ],
        [
          {
            selectionStartLineNumber: line,
            selectionStartColumn: column,
            positionLineNumber: line,
            positionColumn: column,
          },
        ],
      );
      closing = false;
    },
  );
}
