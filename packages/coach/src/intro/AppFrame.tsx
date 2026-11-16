'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { LEDGERLINE_APP_FILES, type IntroAction, type IntroView } from '@coding-coach/content';
import { buildSrcDoc } from '@coding-coach/sandbox';

const emptySubscribe = () => () => {};

// `buildSrcDoc` parses with DOMParser, which the server doesn't have, so the first (hydration) render
// must not put its server string in srcDoc: React would never patch the attribute afterwards.
function useHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

/** One run of a step: the app is reset to its sample data on `startView`, then the actions play. */
interface IntroRun {
  key: string;
  startView: IntroView;
  actions: IntroAction[];
  speed: number;
  /** Carry on from the screen as it is, rather than resetting to the sample data first. */
  keep?: boolean;
}

interface Props {
  /** The screen on show. It follows the step, and an answer from the coach can change it. */
  view: IntroView;
  point?: string;
  /** Null while the intro is paused or the coach is answering. */
  run: IntroRun | null;
  onActionsDone: (key: string) => void;
  /** The viewer pressed the mouse inside the app. */
  onTouch: () => void;
  /** On the viewer's turn, the element the coach is waiting for them to press. */
  awaiting?: string;
  onTapped?: () => void;
}

/** The finished app in a frame. The coach drives it like an instructor sharing their screen; the viewer can take the mouse at any time. */
export function AppFrame({ view, point, run, onActionsDone, onTouch, awaiting, onTapped }: Props) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const latest = useRef({ view, point, run, onActionsDone, onTouch, awaiting, onTapped });
  const hydrated = useHydrated();
  const [doc, setDoc] = useState<string | null>(null);
  if (hydrated && doc === null) setDoc(buildSrcDoc(LEDGERLINE_APP_FILES));

  const post = useCallback(
    (message: object) => frameRef.current?.contentWindow?.postMessage(message, '*'),
    [],
  );

  const sendRun = useCallback(() => {
    const { run: current } = latest.current;
    if (!ready.current) return;
    if (!current) return post({ __intro: 'stop' });
    if (!current.keep) post({ __intro: 'reset', view: current.startView });
    post({
      __intro: 'run',
      key: current.key,
      speed: current.speed,
      actions: current.actions,
    });
  }, [post]);

  const sendPoint = useCallback(
    () =>
      post({
        __coachCmd: true,
        type: 'point',
        selector: latest.current.point,
        finger: false,
      }),
    [post],
  );

  useEffect(() => {
    latest.current = { view, point, run, onActionsDone, onTouch, awaiting, onTapped };
  });

  // The frame only listens once its document has loaded; until then `ready` holds the messages back.
  const runKey = run?.key ?? null;
  useEffect(() => {
    sendRun();
  }, [runKey, sendRun]);

  useEffect(() => {
    if (ready.current) post({ __intro: 'view', view });
  }, [view, post]);

  const sendAwait = useCallback(
    () => post({ __intro: 'await', selector: latest.current.awaiting ?? null }),
    [post],
  );

  useEffect(() => {
    if (ready.current) sendAwait();
  }, [awaiting, sendAwait]);

  useEffect(() => {
    sendPoint();
    // The new screen has to be drawn before its elements can be ringed.
    const id = setTimeout(sendPoint, 120);
    return () => clearTimeout(id);
  }, [point, view, sendPoint]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frameRef.current?.contentWindow) return;
      const data = e.data;
      if (data?.__coach && data.type === 'ready') {
        ready.current = true;
        sendRun();
        sendPoint();
        sendAwait();
      }
      if (data?.__intro === 'done') latest.current.onActionsDone(data.key);
      if (data?.__intro === 'touch') latest.current.onTouch();
      if (data?.__intro === 'tapped') latest.current.onTapped?.();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [sendRun, sendPoint, sendAwait]);

  return (
    <iframe
      ref={frameRef}
      title="Ledgerline, the finished app"
      srcDoc={doc ?? undefined}
      sandbox="allow-scripts"
      className="h-full w-full border-0 bg-paper"
    />
  );
}
