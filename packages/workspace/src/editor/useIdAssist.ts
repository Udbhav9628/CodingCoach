import { useEffect, useMemo, type RefObject } from 'react';
import type { Monaco } from '@monaco-editor/react';
import type { PreviewFile } from '@coding-coach/sandbox';
import { idProblems, pageIds } from './idAssist';
import { setSuggestedIds, showIdProblems } from './editorAssist';

interface Args {
  files: PreviewFile[];
  current: PreviewFile | undefined;
  pageSpots?: Record<string, string>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editorRef: RefObject<any>;
  monacoRef: RefObject<Monaco | null>;
  editorReady: number;
}

/** Hands the page's ids to the editor's suggestions, and marks the ids the open JS file gets wrong. */
export function useIdAssist({
  files,
  current,
  pageSpots,
  editorRef,
  monacoRef,
  editorReady,
}: Args) {
  const htmlText = files
    .filter((f) => f.language === 'html')
    .map((f) => f.content)
    .join('\n');
  const ids = useMemo(
    () => pageIds([{ name: 'index.html', language: 'html', content: htmlText }], pageSpots),
    [htmlText, pageSpots],
  );
  useEffect(() => {
    setSuggestedIds(ids);
    return () => setSuggestedIds([]);
  }, [ids]);

  const currentJs = current?.language === 'javascript' ? current.content : null;
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const model = editor?.getModel?.();
    if (!monaco || !model) return;
    showIdProblems(monaco, model, currentJs === null ? [] : idProblems(currentJs, ids, htmlText));
  }, [editorRef, monacoRef, currentJs, ids, htmlText, editorReady]);
}
