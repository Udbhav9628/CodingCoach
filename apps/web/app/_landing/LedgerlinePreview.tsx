'use client';

import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { AppFrame } from '@coding-coach/coach';

const noop = () => {};

type FrameProps = Pick<ComponentProps<typeof AppFrame>, 'run' | 'onActionsDone' | 'onTouch'>;

/**
 * The real Ledgerline app, drawn `virtualWidth` wide and scaled to fill its box, so it keeps the
 * layout of a screen that size however small the box is. The scale reads the box's layout size,
 * which the hero's scroll transforms don't change.
 */
export function LedgerlinePreview({
  virtualWidth,
  run = null,
  onActionsDone = noop,
  onTouch = noop,
}: { virtualWidth: number } & Partial<FrameProps>) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ scale: number; height: number } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      // The phone or the laptop layout is display:none, and has no size to fit.
      if (!el.clientWidth) return;
      const scale = el.clientWidth / virtualWidth;
      setSize({ scale, height: el.clientHeight / scale });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [virtualWidth]);

  return (
    <div ref={box} className="relative min-h-0 flex-1 overflow-hidden bg-white">
      {size && (
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{ width: virtualWidth, height: size.height, scale: size.scale }}
        >
          {/* Each run resets the app to its own screen, so the view is never changed from here:
              pausing must leave the app where it is. */}
          <AppFrame
            view="dashboard"
            run={run}
            onActionsDone={onActionsDone}
            onTouch={onTouch}
            onActivity={noop}
          />
        </div>
      )}
    </div>
  );
}
