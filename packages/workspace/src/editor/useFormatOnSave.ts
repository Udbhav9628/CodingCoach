import { useEffect, useRef, type RefObject } from 'react';
import type { PreviewFile } from '@coding-coach/sandbox';

interface Args {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editorRef: RefObject<any>;
  filesRef: RefObject<PreviewFile[]>;
  /** Off while the coach is typing: its script must stay exactly as written. */
  canFormat: boolean;
  save: (files?: PreviewFile[]) => void;
}

/** Save, after tidying the open file the way an editor's "format on save" does.
 *  The format is an edit in the editor, so ⌘Z/Ctrl+Z takes it back. */
export function useFormatOnSave({ editorRef, filesRef, canFormat, save }: Args) {
  const canFormatRef = useRef(canFormat);
  useEffect(() => {
    canFormatRef.current = canFormat;
  }, [canFormat]);
  // ⌘S can reach both the editor's command and the workspace's key handler; one format at a time.
  const formatting = useRef(false);

  // Reads refs: Monaco's ⌘S command is registered once, with the first render's handler.
  return async () => {
    const editor = editorRef.current;
    const model = editor?.getModel();
    const name: string | undefined = model?.uri?.path?.replace(/^\//, '');
    const file = filesRef.current.find((f) => f.name === name);
    if (!file || file.readOnly || !canFormatRef.current) return save();
    if (formatting.current) return;
    formatting.current = true;
    try {
      await editor.getAction('editor.action.formatDocument')?.run();
    } finally {
      formatting.current = false;
    }
    // The format's own change reaches `files` a render later, so the saved copy is read from the editor.
    const content: string = model.getValue();
    save(filesRef.current.map((f) => (f.name === name ? { ...f, content } : f)));
  };
}
