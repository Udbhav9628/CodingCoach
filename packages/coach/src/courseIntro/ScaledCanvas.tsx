'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  MIN_VIRTUAL_WIDTH,
  PHONE_STAGE_WIDTH,
  PHONE_VIRTUAL_WIDTH,
  VIRTUAL_HEIGHT,
} from './constants';

/** Draws its children at a fixed height and scales them to the box, so the app reads at the same size on every screen. The width follows the box's shape, so the app reflows to fill the stage, and widens when the coach rests. On a phone it is drawn at a phone's width and fills the height instead. The children are still real DOM, so the viewer can click them. */
export function ScaledCanvas({ children }: { children: ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 0, width: 0, height: 0 });
  const { scale } = fit;

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    // The observer reports the box's size as soon as it starts watching, and on every frame the coach's
    // column moves, so the app follows the stage without an animation of its own.
    const observer = new ResizeObserver(() => {
      const next =
        box.clientWidth < PHONE_STAGE_WIDTH
          ? Math.min(1, box.clientWidth / PHONE_VIRTUAL_WIDTH)
          : Math.min(box.clientWidth / MIN_VIRTUAL_WIDTH, box.clientHeight / VIRTUAL_HEIGHT);
      setFit({ scale: next, width: box.clientWidth / next, height: box.clientHeight / next });
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={boxRef} className="absolute inset-0 overflow-hidden">
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width: fit.width,
          height: fit.height,
          transform: `translate(-50%, -50%) scale(${scale})`,
          visibility: scale ? 'visible' : 'hidden',
        }}
      >
        {children}
      </div>
    </div>
  );
}
