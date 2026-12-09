'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  MIN_VIRTUAL_WIDTH,
  PHONE_FRAME_FILL,
  PHONE_STAGE_WIDTH,
  PHONE_VIRTUAL_HEIGHT,
  PHONE_VIRTUAL_WIDTH,
  VIRTUAL_HEIGHT,
} from './constants';

interface Fit {
  scale: number;
  width: number;
  height: number;
}

const measure = (box: HTMLElement, phone: boolean): Fit => {
  // In a phone: a phone's screen, as tall as the stage allows.
  if (phone) {
    const scale = Math.min(
      (box.clientHeight * PHONE_FRAME_FILL) / PHONE_VIRTUAL_HEIGHT,
      (box.clientWidth * PHONE_FRAME_FILL) / PHONE_VIRTUAL_WIDTH,
    );
    return { scale, width: PHONE_VIRTUAL_WIDTH, height: PHONE_VIRTUAL_HEIGHT };
  }
  const scale =
    box.clientWidth < PHONE_STAGE_WIDTH
      ? Math.min(1, box.clientWidth / PHONE_VIRTUAL_WIDTH)
      : Math.min(box.clientWidth / MIN_VIRTUAL_WIDTH, box.clientHeight / VIRTUAL_HEIGHT);
  // An empty box (before its first layout) has no scale to draw at, and dividing by it gives NaN.
  if (!scale) return { scale: 0, width: 0, height: 0 };
  return { scale, width: box.clientWidth / scale, height: box.clientHeight / scale };
};

/**
 * Draws its children at a fixed height and scales them to the box, so the app reads at the same size on
 * every screen. The width follows the box's shape, so the app reflows to fill the stage, and widens when the
 * coach rests. On a phone it is drawn at a phone's width and fills the height instead.
 *
 * With `phone`, it is drawn in a phone, the way a friend who opened the link sees it. The same frame shrinks
 * into it, so the app is not reloaded. The children are still real DOM, so the viewer can click them.
 */
export function ScaledCanvas({
  children,
  phone = false,
}: {
  children: ReactNode;
  phone?: boolean;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<Fit>({ scale: 0, width: 0, height: 0 });
  const { scale } = fit;

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    // The observer reports the box's size as soon as it starts watching, and on every frame the coach's
    // column moves, so the app follows the stage without an animation of its own.
    const observer = new ResizeObserver(() => setFit(measure(box, phone)));
    observer.observe(box);
    return () => observer.disconnect();
  }, [phone]);

  return (
    <div ref={boxRef} className={`absolute inset-0 overflow-hidden ${phone ? 'bg-subtle' : ''}`}>
      <div
        className={`absolute left-1/2 top-1/2 transition-transform duration-500 ${
          phone ? 'overflow-hidden rounded-modal border-8 border-ink shadow-panel' : ''
        }`}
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
