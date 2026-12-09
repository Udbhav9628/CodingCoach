import { useCallback, useEffect, useRef, useState } from 'react';
import { buildSrcDoc, type PreviewFile } from '@coding-coach/sandbox';
import type { ConsoleLine } from './ConsolePanel';
import { lineInFile } from './pageSync';
import { useErrorStreak } from './useErrorStreak';
import { PAGE_SETTLE_MS, TOUR_RELOAD_MS } from '../constants';

export interface AppError {
  message: string;
  line: number | null;
  file?: string;
}

/** The learner used the page: typed into a box (its tag, like `input`), or pressed something (its id). */
export type AppAct = { type: 'typed'; tag: string } | { type: 'tapped'; id: string };

interface Args {
  /** The page as the preview shows it: the last save, or what is typed while a tour runs. */
  applied: PreviewFile[];
  /** A tour step can show a different page (the finished one) while the editor stays the learner's. */
  tourPreview?: PreviewFile[];
  followTyping: boolean;
  onAppAct?: (act: AppAct) => void;
}

/** The learner's page in its iframe: rebuilt from the files, and what it reports back (console, errors, clicks). */
export function usePreviewFrame({ applied, tourPreview, followTyping, onAppAct }: Args) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [reloads, setReloads] = useState(0);
  // Address-bar reload rebuilds from the files as they stand, not a browser reload of the iframe.
  const [reloadNonce, setReloadNonce] = useState(0);
  const [logs, setLogs] = useState<ConsoleLine[]>([]);
  const [appError, setAppError] = useState<AppError | null>(null);
  const [blank, setBlank] = useState(false);
  const { struggling, loadStarted, errorSeen, loadReady } = useErrorStreak();

  const [srcDoc, setSrcDoc] = useState(() => buildSrcDoc(tourPreview ?? applied));
  const srcDocRef = useRef(srcDoc);
  useEffect(() => {
    srcDocRef.current = srcDoc;
  }, [srcDoc]);
  const logIdRef = useRef(0);
  // The page the frame last said it had finished loading, so Submit can wait for the page built from the
  // files it grades instead of reading the one before it (or none, mid-reload).
  const readyDoc = useRef<string | null>(null);
  const onReady = useRef(new Set<() => void>());

  useEffect(() => {
    const t = setTimeout(
      () => {
        setLogs([]);
        setAppError(null);
        setBlank(false);
        loadStarted();
        setSrcDoc(buildSrcDoc(tourPreview ?? applied));
        setReloads((n) => n + 1);
      },
      followTyping ? TOUR_RELOAD_MS : 0,
    );
    return () => clearTimeout(t);
  }, [applied, tourPreview, reloadNonce, followTyping, loadStarted]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const d = e.data;
      if (!d || !d.__coach) return;

      // Other pages on screen run the same runtime (the course intro's app, for one); only the learner's own
      // page reaches the workspace and its console.
      if (e.source !== frameRef.current?.contentWindow) return;

      if (d.type === 'console') {
        setLogs((prev) => [
          ...prev.slice(-80),
          { level: d.level, text: d.text, id: logIdRef.current++ },
        ]);
      }
      if (d.type === 'error') {
        // A script run with a source name (logic.js) already counts its own
        // lines; an inline one counts the whole page's, so map it back.
        const named =
          typeof d.file === 'string' && d.file && !d.file.includes('srcdoc')
            ? d.file.split('/').pop()
            : null;
        const mapped = !named && d.line ? lineInFile(srcDocRef.current, d.line) : null;
        setAppError({
          message: d.message,
          line: mapped?.line ?? d.line ?? null,
          file: named ?? mapped?.file,
        });
        errorSeen(d.message);
      }
      if (d.type === 'ready') {
        readyDoc.current = srcDocRef.current;
        onReady.current.forEach((f) => f());
        loadReady();
        setBlank(!d.hasContent);
      }
      if (d.type === 'typed') onAppAct?.({ type: 'typed', tag: d.tag });
      if (d.type === 'tapped') onAppAct?.({ type: 'tapped', id: d.id });
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onAppAct, errorSeen, loadReady]);

  const postToApp = useCallback((msg: Record<string, unknown>) => {
    frameRef.current?.contentWindow?.postMessage({ __coachCmd: true, ...msg }, '*');
  }, []);

  const reload = () => setReloadNonce((n) => n + 1);

  /** Resolves once the page built from these files has loaded and what it reported has been drawn, or
   *  after a while if it never says so. */
  const settled = useCallback(
    (files: PreviewFile[]) =>
      new Promise<void>((resolve) => {
        const want = buildSrcDoc(files);
        const finish = () => {
          onReady.current.delete(check);
          clearTimeout(timer);
          // Two frames: the page's console and error reach the workspace's state before the caller reads them.
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        };
        const check = () => {
          if (readyDoc.current === want) finish();
        };
        const timer = setTimeout(finish, PAGE_SETTLE_MS);
        onReady.current.add(check);
        check();
      }),
    [],
  );

  const openInTab = () => {
    const url = URL.createObjectURL(new Blob([buildSrcDoc(applied)], { type: 'text/html' }));
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  return {
    frameRef,
    srcDoc,
    reloads,
    logs,
    appError,
    blank,
    struggling,
    postToApp,
    reload,
    settled,
    openInTab,
  };
}
