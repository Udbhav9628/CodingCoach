'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { TopicTask } from '@coding-coach/content';
import { buildSrcDoc, type PreviewFile } from '@coding-coach/sandbox';

const emptySubscribe = () => () => {};

// Server render and the hydration render both see false. `buildSrcDoc` parses
// with DOMParser, which Node doesn't have, so the server fallback is a different
// string. Putting that string in srcDoc mismatches hydration, and React will
// not patch an iframe attribute afterwards.
function useHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

interface Props {
  spec: NonNullable<TopicTask['demoApp']>;
  point?: string;
}

const MAX_HEIGHT = 900;

export function ReferenceApp({ spec, point }: Props) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [frameHeight, setFrameHeight] = useState(460);
  const pointRef = useRef(point);

  const hydrated = useHydrated();
  const [doc, setDoc] = useState<string | null>(null);
  if (hydrated && doc === null) setDoc(buildSrcDoc(spec.files as PreviewFile[]));

  const send = () => {
    frameRef.current?.contentWindow?.postMessage(
      { __coachCmd: true, type: 'point', selector: pointRef.current, finger: false },
      '*',
    );
  };
  useEffect(() => {
    pointRef.current = point;
    send();
  }, [point]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frameRef.current?.contentWindow) return;
      const d = e.data;
      if (!d || !d.__coach) return;
      if (d.type === 'ready') send();
      if (d.type === 'size' && typeof d.height === 'number') {
        setFrameHeight(Math.min(MAX_HEIGHT, Math.max(260, d.height)));
        if (pointRef.current) send();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <iframe
      ref={frameRef}
      title="Finished app"
      srcDoc={doc ?? undefined}
      sandbox="allow-scripts"
      style={{ height: frameHeight }}
      className="w-full border-0 transition-[height] duration-200"
    />
  );
}
