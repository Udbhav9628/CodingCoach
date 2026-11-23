import { useCallback, useEffect, useRef, type RefObject } from 'react';
import type { Monaco } from '@monaco-editor/react';
import type { useCoachHelp } from '@coding-coach/coach';
import type { PreviewFile } from '@coding-coach/sandbox';
import type { FileMap } from './codeMap';

type LineAnswer = ReturnType<typeof useCoachHelp>['lineAnswer'];

interface Args {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editorRef: RefObject<any>;
  monacoRef: RefObject<Monaco | null>;
  editorReady: number;
  /** The open file and the code maps as of the last render. Handlers registered once per mount read them here. */
  liveRef: RefObject<{ maps: Record<string, FileMap>; file: PreviewFile | undefined }>;
  postToApp: (msg: Record<string, unknown>) => void;
  /** The lines the coach is asking the learner to pick from, when it is. */
  lineAnswer: LineAnswer;
  openName: string | undefined;
  activeFile: string | undefined;
}

/** Hovering a line rings what it paints on the page, and the lines of a coach question are marked
 *  and pickable. Returns `wireHover`, to call once when the editor mounts. */
export function useLineHover({
  editorRef,
  monacoRef,
  editorReady,
  liveRef,
  postToApp,
  lineAnswer,
  openName,
  activeFile,
}: Args) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const hoverDecorations = useRef<any>(null);
  const hoveredLine = useRef<number | null>(null);
  const clearHover = useCallback(() => {
    hoveredLine.current = null;
    hoverDecorations.current?.clear();
    postToApp({ type: 'highlight', selectors: [] });
  }, [postToApp]);

  const lineAnswerRef = useRef(lineAnswer);
  useEffect(() => {
    lineAnswerRef.current = lineAnswer;
  }, [lineAnswer]);
  const answerFor = (line: number | undefined) => {
    const a = lineAnswerRef.current;
    return a && line && a.file === liveRef.current.file?.name && line >= a.from && line <= a.to
      ? a
      : undefined;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const answerDecorations = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const answerHover = useRef<any>(null);
  const answerFile = lineAnswer?.file;
  const answerFrom = lineAnswer?.from;
  const answerTo = lineAnswer?.to;
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    answerDecorations.current?.clear();
    answerHover.current?.clear();
    const on = !!answerFrom && !!answerTo && answerFile === openName;
    editor.getDomNode()?.classList.toggle('answer-mode', on);
    if (!on) return;
    const decos = [];
    for (let l = answerFrom!; l <= answerTo!; l++)
      decos.push({
        range: new monaco.Range(l, 1, l, 1),
        options: { isWholeLine: true, className: 'answer-line' },
      });
    answerDecorations.current = editor.createDecorationsCollection(decos);
    answerHover.current = editor.createDecorationsCollection([]);
    editor.revealLinesInCenterIfOutsideViewport(answerFrom, answerTo);
  }, [editorRef, monacoRef, answerFile, answerFrom, answerTo, openName, editorReady]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const wireHover = (editor: any, monaco: Monaco) => {
    hoverDecorations.current = editor.createDecorationsCollection([]);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    editor.onMouseDown((e: any) => {
      const line: number | undefined = e.target?.position?.lineNumber;
      const a = answerFor(line);
      if (a && line) a.onPick(line, editor.getModel()?.getLineContent(line) ?? '');
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    editor.onMouseMove((e: any) => {
      const { maps: m, file } = liveRef.current;
      const line: number | undefined = e.target?.position?.lineNumber;
      answerHover.current?.set(
        answerFor(line)
          ? [
              {
                range: new monaco.Range(line, 1, line, 1),
                options: { isWholeLine: true, className: 'answer-line-hover' },
              },
            ]
          : [],
      );
      if (!line || line === hoveredLine.current) return;
      hoveredLine.current = line;
      const selectors = file ? (m[file.name]?.selectorsForLine(line) ?? []) : [];
      postToApp({ type: 'highlight', selectors });
      hoverDecorations.current?.set(
        selectors.length
          ? [
              {
                range: new monaco.Range(line, 1, line, 1),
                options: { isWholeLine: true, className: 'hover-line' },
              },
            ]
          : [],
      );
    });
    editor.onMouseLeave(() => clearHover());
  };

  useEffect(() => {
    clearHover();
  }, [activeFile, clearHover]);

  return wireHover;
}
