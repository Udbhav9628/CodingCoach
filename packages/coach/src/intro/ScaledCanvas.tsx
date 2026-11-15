'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from './constants';

/** Shows its children on a fixed-size canvas and scales that canvas to fit the box it sits in, like a recording. Every viewer sees the same layout, so the instructor's cursor and the captions land in the same places on any screen. The children are still real DOM, so the viewer can click them. */
export function ScaledCanvas({ children }: { children: ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  // The first scale is applied without animating, so the app does not grow in on load.
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    // The observer reports the box's size as soon as it starts watching, so the first scale arrives with it.
    const observer = new ResizeObserver(() =>
      setScale(Math.min(box.clientWidth / VIRTUAL_WIDTH, box.clientHeight / VIRTUAL_HEIGHT)),
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!scale) return;
    const id = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(id);
  }, [scale]);

  return (
    <div ref={boxRef} className="absolute inset-0 overflow-hidden">
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width: VIRTUAL_WIDTH,
          height: VIRTUAL_HEIGHT,
          transform: `translate(-50%, -50%) scale(${scale})`,
          visibility: scale ? 'visible' : 'hidden',
          transition: settled ? 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        }}
      >
        {children}
      </div>
    </div>
  );
}
