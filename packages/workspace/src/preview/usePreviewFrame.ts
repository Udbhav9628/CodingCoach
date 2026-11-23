import { useCallback, useEffect, useRef, useState } from 'react';
import { buildSrcDoc, type CheckResult, type PreviewFile } from '@coding-coach/sandbox';
import type { PageChange } from '@coding-coach/content';
import type { ConsoleLine } from './ConsolePanel';
import { lineInFile } from './pageSync';
import { useErrorStreak } from './useErrorStreak';
import { TOUR_RELOAD_MS } from '../constants';

export interface AppError {
  message: string;
  line: number | null;
  file?: string;
}

interface Args {
  /** The page as the preview shows it: the last save, or what is typed while a tour runs. */
  applied: PreviewFile[];
  /** A tour step can show a different page (the finished one) while the editor stays the learner's. */
  tourPreview?: PreviewFile[];
  followTyping: boolean;
  /** What the goal walkthrough paints onto the live page. */
  picture: { changes: PageChange[]; flash: string[] } | null;
  onAppClick?: (id: string | null) => void;
  resolveCheck: (id: string, results: CheckResult[]) => void;
}

/** The learner's page in its iframe: rebuilt from the files, and what it reports back (console, errors, clicks). */
export function usePreviewFrame({
  applied,
  tourPreview,
  followTyping,
  picture,
  onAppClick,
  resolveCheck,
}: Args) {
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
  const pictureRef = useRef(picture);
  const logIdRef = useRef(0);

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

      // Submit runs a second, hidden copy of the app and clicks its buttons.
      // Everything except the check result has to be ignored from that copy, or
      // its synthetic clicks would reach the workspace and its logs would appear
      // in the learner's console.
      const fromLearnersApp = e.source === frameRef.current?.contentWindow;

      if (d.type === 'check-result') {
        resolveCheck(d.id, d.results ?? []);
        return;
      }
      if (!fromLearnersApp) return;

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
        loadReady();
        setBlank(!d.hasContent);
        const shot = pictureRef.current;
        if (shot) {
          frameRef.current?.contentWindow?.postMessage(
            { __coachCmd: true, type: 'set', changes: shot.changes },
            '*',
          );
        }
      }
      if (d.type === 'click') {
        onAppClick?.(d.id);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onAppClick, resolveCheck, errorSeen, loadReady]);

  const postToApp = useCallback((msg: Record<string, unknown>) => {
    frameRef.current?.contentWindow?.postMessage({ __coachCmd: true, ...msg }, '*');
  }, []);

  // The goal walkthrough paints the target onto the live page, then a reload
  // puts the learner's own page back.
  const painted = useRef(false);
  useEffect(() => {
    pictureRef.current = picture;
    if (!picture) {
      if (painted.current) {
        painted.current = false;
        setReloadNonce((n) => n + 1);
      }
      return;
    }
    painted.current = true;
    postToApp({ type: 'set', changes: picture.changes });
    if (picture.flash.length) postToApp({ type: 'flash', selectors: picture.flash });
  }, [picture, postToApp]);

  const reload = () => setReloadNonce((n) => n + 1);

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
    openInTab,
  };
}
