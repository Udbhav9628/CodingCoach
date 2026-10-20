'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { TopicTask } from '@/app/content';
import { buildSrcDoc, type PreviewFile } from '@/app/workspace/previewRuntime';
import { withValues } from '@/app/workspace/ast';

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

export type StaticSpec = NonNullable<TopicTask['demoApp']>;
export interface FrameRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Props {
  spec: StaticSpec;
  orderIndex: number;
  /** Ring this element on the page (and report where it is). */
  point?: { selector?: string; finger?: boolean };
  /** Where the pointed element is, inside the frame; null when it isn't on the page. */
  onRect?: (rect: FrameRect | null) => void;
  maxHeight?: number;
  className?: string;
}

// The finished page: its files run once, re-run with another order's values
// swapped in (withValues), which is exactly how the learner's page is graded.
export function ReferenceApp({
  spec,
  orderIndex,
  point,
  onRect,
  maxHeight = 900,
  className = '',
}: Props) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [frameHeight, setFrameHeight] = useState(460);
  const orders = spec.tryOrders;
  const selector = point?.selector;
  const finger = !!point?.finger;
  const pointRef = useRef({ selector, finger });
  const rectCb = useRef(onRect);
  useEffect(() => {
    rectCb.current = onRect;
  });

  const hydrated = useHydrated();
  const [docFor, setDocFor] = useState<{ index: number; doc: string } | null>(null);
  if (hydrated && (!docFor || docFor.index !== orderIndex)) {
    const order = orders?.list[orderIndex];
    const files = (spec.files as PreviewFile[]).map((f) => {
      if (!order || f.name !== orders.file) return f;
      return { ...f, content: withValues(f.content, order.values)?.code ?? f.content };
    });
    setDocFor({ index: orderIndex, doc: buildSrcDoc(files) });
  }

  // Point (and ask where the element is) whenever the target changes, and
  // again whenever the page reloads with another order.
  const send = () => {
    const w = frameRef.current?.contentWindow;
    const p = pointRef.current;
    w?.postMessage(
      { __coachCmd: true, type: 'point', selector: p.selector, finger: p.finger },
      '*',
    );
    if (p.selector) w?.postMessage({ __coachCmd: true, type: 'rect', selector: p.selector }, '*');
    else rectCb.current?.(null);
  };
  useEffect(() => {
    pointRef.current = { selector, finger };
    send();
  }, [selector, finger]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frameRef.current?.contentWindow) return;
      const d = e.data;
      if (!d || !d.__coach) return;
      if (d.type === 'ready') send();
      if (d.type === 'size' && typeof d.height === 'number') {
        setFrameHeight(Math.min(maxHeight, Math.max(260, d.height)));
        if (pointRef.current.selector) send();
      }
      if (d.type === 'rect' && d.selector === pointRef.current.selector)
        rectCb.current?.(d.rect ?? null);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [maxHeight]);

  return (
    <iframe
      ref={frameRef}
      title="Finished app"
      srcDoc={docFor?.doc}
      sandbox="allow-scripts"
      style={{ height: frameHeight }}
      className={`w-full border-0 transition-[height] duration-200 ${className}`}
    />
  );
}
