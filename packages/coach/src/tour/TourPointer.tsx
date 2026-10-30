'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { TourTarget } from '@coding-coach/content';
import { CoachAvatar } from '@coding-coach/coach-core';
import { formatContent } from '@coding-coach/coach-core';
import type { Rect, TourView } from './types';
import { PlayGate, arc, IconButton, same, lineRangeOf, resolve } from './PointerParts';

// Positions are measured live, so the hand follows typing, scrolling, and a reload. Sound waits for a click: browsers only allow it after one.

interface Props {
  tour: TourView;
  rootRef: RefObject<HTMLElement | null>;
  frameRef: RefObject<HTMLIFrameElement | null>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editorRef: RefObject<any>;
}

const MEASURE_MS = 90;
const BUBBLE_W = 270;
const SPRING = { type: 'spring', stiffness: 170, damping: 24 } as const;

export function TourPointer({ tour, rootRef, frameRef, editorRef }: Props) {
  const [rect, setRect] = useState<Rect | null>(null);
  const [bounds, setBounds] = useState({ w: 0, h: 0 });
  const { at, typing } = tour;
  // A help reply with nothing to point at is just the coach talking: no ring,
  // no hand, nothing dimmed, only the bubble.
  const free = tour.kind === 'help' && !at && !typing;

  // The preview is sandboxed, so an element's position has to be asked for.
  const appSelector = !typing && at && 'app' in at ? at.app : undefined;
  const [appRect, setAppRect] = useState<{ selector: string; rect: Rect | null } | null>(null);

  useEffect(() => {
    if (!appSelector) return;
    const onMessage = (e: MessageEvent) => {
      const d = e.data;
      if (!d?.__coach || d.type !== 'rect' || d.selector !== appSelector) return;
      if (e.source !== frameRef.current?.contentWindow) return;
      setAppRect({ selector: d.selector, rect: d.rect });
    };
    window.addEventListener('message', onMessage);
    const ask = () =>
      frameRef.current?.contentWindow?.postMessage(
        { __coachCmd: true, type: 'rect', selector: appSelector },
        '*',
      );
    const id = setInterval(ask, 250);
    ask();
    return () => {
      window.removeEventListener('message', onMessage);
      clearInterval(id);
    };
  }, [appSelector, frameRef]);

  // Ring the line(s) being explained in the editor itself, and bring them into
  // view. Keyed by file as well as line, so it follows the coach switching files.
  const lineTarget = !typing && at && ('line' in at || 'lineNo' in at) ? JSON.stringify(at) : '';
  const [lineKey, setLineKey] = useState('');
  useEffect(() => {
    const editor = editorRef.current;
    if (!lineTarget || !editor) return;
    const target = JSON.parse(lineTarget) as TourTarget;
    const find = () => {
      const r = lineRangeOf(editor, target);
      const k = r ? `${editor.getModel()?.uri?.toString()}#${r[0]}-${r[1]}` : '';
      setLineKey((prev) => (prev === k ? prev : k));
    };
    find();
    const id = setInterval(find, 200);
    return () => clearInterval(id);
  }, [lineTarget, editorRef]);

  useEffect(() => {
    const editor = editorRef.current;
    const [a, b] = (lineKey.split('#')[1] ?? '').split('-').map(Number);
    if (!lineTarget || !editor || !a) return;
    editor.revealLinesInCenterIfOutsideViewport(a, b || a);
    const deco = editor.createDecorationsCollection([
      {
        range: { startLineNumber: a, startColumn: 1, endLineNumber: b || a, endColumn: 1 },
        options: { isWholeLine: true, className: 'tour-line' },
      },
    ]);
    return () => deco.clear();
  }, [lineKey, lineTarget, editorRef]);

  // When the pointer leaves the code for the page, a line is drawn between them
  // for a moment: this text made that thing.
  const [trail, setTrail] = useState<{ from: Rect; to: Rect; id: number } | null>(null);
  const lastEditorRect = useRef<Rect | null>(null);
  const lastKind = useRef<string>('');

  useEffect(() => {
    const measure = () => {
      const root = rootRef.current;
      if (!root) return;
      const base = root.getBoundingClientRect();
      setBounds((b) =>
        b.w === base.width && b.h === base.height ? b : { w: base.width, h: base.height },
      );
      const r = free
        ? null
        : resolve(root, at, typing, editorRef.current, frameRef.current, appRect);
      const next = r && { x: r.x - base.left, y: r.y - base.top, w: r.w, h: r.h };
      const kind =
        typing || (at && ('line' in at || 'lineNo' in at))
          ? 'code'
          : at && 'app' in at && appRect?.rect
            ? 'app'
            : 'other';
      if (next && kind === 'app' && lastKind.current === 'code' && lastEditorRect.current) {
        setTrail({ from: lastEditorRect.current, to: next, id: Date.now() });
      }
      if (next && kind === 'code') lastEditorRect.current = next;
      if (kind !== 'other' || lastKind.current !== 'code') lastKind.current = kind;
      setRect((prev) => (same(prev, next) ? prev : next));
    };
    measure();
    const id = setInterval(measure, MEASURE_MS);
    return () => clearInterval(id);
  }, [at, typing, free, appRect, rootRef, editorRef, frameRef]);

  useEffect(() => {
    if (!trail) return;
    const t = setTimeout(() => setTrail(null), 1600);
    return () => clearTimeout(t);
  }, [trail]);

  // Clicking around the workspace pauses the video, unless the coach is
  // waiting for exactly that.
  const bubbleRef = useRef<HTMLDivElement>(null);
  const { yourTurn, onHardPause, started } = tour;
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !started) return;
    const onDown = (e: PointerEvent) => {
      if (yourTurn || bubbleRef.current?.contains(e.target as Node)) return;
      // The task list is part of this moment. Choosing a row is not looking away.
      if (e.target instanceof Element && e.target.closest('[data-goal-list]')) return;
      onHardPause();
    };
    root.addEventListener('pointerdown', onDown);
    return () => root.removeEventListener('pointerdown', onDown);
  }, [rootRef, yourTurn, onHardPause, started]);

  if (!tour.started) return <PlayGate tour={tour} />;
  if (!rect && !free) return null;

  // Point at small things' middle; into big regions from their top-left.
  const at0 = rect ?? { x: 0, y: 0, w: 0, h: 0 };
  const big = at0.w > 320 || at0.h > 200;
  const px = big ? at0.x + 48 : at0.x + Math.min(at0.w / 2, 60);
  const py = big ? at0.y + 48 : at0.y + at0.h / 2;
  const toRight = px + 44 + BUBBLE_W < bounds.w - 12;
  const bx = toRight ? px + 44 : Math.max(12, px - 20 - BUBBLE_W);
  const by = Math.min(Math.max(12, py - 20), Math.max(12, bounds.h - (tour.isLast ? 300 : 200)));
  const current = [...tour.chapters].reverse().find((c) => c.index <= tour.index);

  return (
    <div className="absolute inset-0 z-50 pointer-events-none overflow-hidden">
      {!free && (
        <motion.div
          className="absolute left-0 top-0 rounded-lg border-2 border-primary/80 shadow-[0_0_0_4px_rgba(99,102,241,0.15)]"
          animate={{ x: at0.x - 4, y: at0.y - 4, width: at0.w + 8, height: at0.h + 8 }}
          transition={SPRING}
        />
      )}

      <AnimatePresence>
        {trail && (
          <motion.svg
            key={trail.id}
            className="absolute inset-0 w-full h-full"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <motion.path
              d={arc(trail.from, trail.to)}
              fill="none"
              stroke="rgb(129,140,248)"
              strokeWidth={2.5}
              strokeDasharray="6 5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </motion.svg>
        )}
      </AnimatePresence>

      {/* The coach's own hand, with the coach on it, so it never reads as the learner's mouse */}
      {!free && (
        <motion.div
          className="absolute left-0 top-0"
          animate={{ x: px, y: py }}
          transition={SPRING}
        >
          <motion.span
            className="absolute -left-4 -top-4 w-8 h-8 rounded-full bg-primary/30"
            animate={{ scale: [1, 1.6, 1], opacity: [0.8, 0.15, 0.8] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            className="relative drop-shadow-lg"
            aria-hidden
          >
            <path
              d="M3 2l7 19 2.6-7.4L20 11z"
              fill="rgb(129,140,248)"
              stroke="white"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          <div className="absolute left-5 top-4 scale-[0.55] origin-top-left">
            <CoachAvatar size={40} />
          </div>
        </motion.div>
      )}

      <motion.div
        ref={bubbleRef}
        // With nothing to point at, the bubble sits just above the Ask button.
        className={`absolute pointer-events-auto ${free ? 'left-4 bottom-[76px]' : 'left-0 top-0'}`}
        style={{ width: BUBBLE_W }}
        animate={free ? { x: 0, y: 0 } : { x: bx, y: by }}
        transition={SPRING}
      >
        <div className="rounded-xl bg-surface-raised border border-white/10 shadow-2xl px-4 py-3 overflow-hidden">
          {tour.yourTurn && (
            <span className="mb-2 inline-block rounded-full bg-amber-400/15 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-amber-300">
              Your turn
            </span>
          )}
          <AnimatePresence mode="wait">
            <motion.p
              key={tour.say}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="text-[15px] leading-snug text-white [overflow-wrap:anywhere]"
            >
              {formatContent(tour.say)}
            </motion.p>
          </AnimatePresence>

          {tour.isLast && tour.kind === 'help' && tour.footer}
          {tour.isLast && tour.kind === 'help' && !tour.footer && (
            <button
              onClick={tour.onFinish}
              className="mt-3 w-full rounded-lg bg-primary px-3 py-2 text-[13px] font-semibold text-white hover:bg-primary/90"
            >
              Got it
            </button>
          )}

          {tour.isLast && tour.kind === 'intro' && (
            <>
              <ul className="mt-3 space-y-1.5 text-[13px]">
                <li>
                  <b className="text-orange-300">HTML</b>{' '}
                  <span className="text-text-low">what&apos;s on the page</span>
                </li>
                <li>
                  <b className="text-sky-300">CSS</b>{' '}
                  <span className="text-text-low">how it looks</span>
                </li>
                <li>
                  <b className="text-yellow-300">JavaScript</b>{' '}
                  <span className="text-text-low">what it does: yours</span>
                </li>
              </ul>
              <button
                onClick={tour.onFinish}
                className="mt-3 w-full rounded-lg bg-primary px-3 py-2 text-[13px] font-semibold text-white hover:bg-primary/90"
              >
                Start building
              </button>
            </>
          )}

          <div className="mt-3 flex items-center gap-0.5 text-text-low">
            <IconButton label="Back one step" onClick={tour.onBack}>
              ⏮
            </IconButton>
            <IconButton label={tour.paused ? 'Play' : 'Pause'} onClick={tour.onPause}>
              {tour.paused ? '▶' : '❚❚'}
            </IconButton>
            <IconButton label="Replay this step" onClick={tour.onReplay}>
              ↺
            </IconButton>
            <IconButton label={tour.muted ? 'Unmute' : 'Mute'} onClick={tour.onMute}>
              {tour.muted ? '🔇' : '🔊'}
            </IconButton>
            <button
              onClick={tour.onRate}
              title="Speed"
              className="h-7 px-1.5 rounded-md text-[11px] font-mono hover:bg-white/10 hover:text-text-high"
            >
              {tour.rate}×
            </button>
            <button onClick={tour.onSkip} className="ml-auto text-[11.5px] hover:text-text-high">
              {tour.kind === 'help' ? 'Close' : 'Skip'}
            </button>
          </div>

          {tour.kind === 'intro' && (
            <div className="mt-2 flex gap-1">
              {tour.chapters.map((c, i) => {
                const end = tour.chapters[i + 1]?.index ?? tour.total;
                const fill = Math.max(0, Math.min(1, (tour.index + 1 - c.index) / (end - c.index)));
                return (
                  <button
                    key={c.label}
                    onClick={() => tour.onChapter(c.index)}
                    className="flex-1 min-w-0 text-left group"
                    title={`Jump to ${c.label}`}
                  >
                    <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-primary transition-[width] duration-300"
                        style={{ width: `${fill * 100}%` }}
                      />
                    </div>
                    <span
                      className={`block mt-1 truncate text-[10px] ${
                        current?.label === c.label
                          ? 'text-text-high'
                          : 'text-text-low/70 group-hover:text-text-high'
                      }`}
                    >
                      {c.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
