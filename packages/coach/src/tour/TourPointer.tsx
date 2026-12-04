'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { TourTarget } from '@coding-coach/content';
import type { Rect, TourView } from './types';
import { arc, same, lineRangeOf, partRangesOf, resolve } from './pointerGeometry';
import { MEASURE_MS } from '../constants';
import { CoachMark } from '../shell/CoachMark';

interface Props {
  tour: TourView;
  rootRef: RefObject<HTMLElement | null>;
  frameRef: RefObject<HTMLIFrameElement | null>;
  /** The goal page, when it is shown beside theirs. */
  goalFrameRef: RefObject<HTMLIFrameElement | null>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editorRef: RefObject<any>;
}

const SPRING = { type: 'spring', stiffness: 170, damping: 24 } as const;

export function TourPointer({ tour, rootRef, frameRef, goalFrameRef, editorRef }: Props) {
  // Every ring it draws; its hand goes on the first.
  const [rects, setRects] = useState<Rect[]>([]);
  // The workspace's height, so a label near the bottom goes above its ring instead.
  const [rootH, setRootH] = useState(0);
  const { at, typing } = tour;
  const free = tour.kind === 'help' && !at && !typing;

  // The preview is sandboxed, so an element's position has to be asked for, of each page on screen.
  const appSelector = !typing && at && 'app' in at ? at.app : undefined;
  const [appRect, setAppRect] = useState<{
    selector: string;
    theirs: Rect | null;
    goal: Rect | null;
  } | null>(null);

  useEffect(() => {
    if (!appSelector) return;
    const onMessage = (e: MessageEvent) => {
      const d = e.data;
      if (!d?.__coach || d.type !== 'rect' || d.selector !== appSelector) return;
      const side =
        e.source === frameRef.current?.contentWindow
          ? 'theirs'
          : e.source === goalFrameRef.current?.contentWindow
            ? 'goal'
            : null;
      if (!side) return;
      setAppRect((prev) => {
        const kept = prev?.selector === d.selector ? prev : null;
        return {
          selector: d.selector,
          theirs: kept?.theirs ?? null,
          goal: kept?.goal ?? null,
          [side]: d.rect,
        };
      });
    };
    window.addEventListener('message', onMessage);
    const ask = () => {
      for (const ref of [frameRef, goalFrameRef]) {
        ref.current?.contentWindow?.postMessage(
          { __coachCmd: true, type: 'rect', selector: appSelector },
          '*',
        );
      }
    };
    const id = setInterval(ask, 250);
    ask();
    return () => {
      window.removeEventListener('message', onMessage);
      clearInterval(id);
    };
  }, [appSelector, frameRef, goalFrameRef]);

  // Keyed by file as well as line, so it follows the coach switching files.
  const lineTarget = !typing && at && ('line' in at || 'lineNo' in at) ? JSON.stringify(at) : '';
  const [lineKey, setLineKey] = useState('');
  useEffect(() => {
    const editor = editorRef.current;
    if (!lineTarget || !editor) return;
    const target = JSON.parse(lineTarget) as TourTarget;
    const find = () => {
      const r = lineRangeOf(editor, target);
      const parts = partRangesOf(editor, target).map((p) => `${p.line}:${p.from}-${p.to}`);
      const k = r
        ? `${editor.getModel()?.uri?.toString()}#${r[0]}-${r[1]}${parts.length ? `@${parts.join(',')}` : ''}`
        : '';
      setLineKey((prev) => (prev === k ? prev : k));
    };
    find();
    const id = setInterval(find, 200);
    return () => clearInterval(id);
  }, [lineTarget, editorRef]);

  // Brings the line into view. The ring is the only mark on it: a line highlight and a part fill on top of the
  // ring made three marks for one thing, and the learner could not tell which one mattered.
  useEffect(() => {
    const editor = editorRef.current;
    const [a, b] = (lineKey.split('#')[1] ?? '').split('@')[0].split('-').map(Number);
    if (!lineTarget || !editor || !a) return;
    editor.revealLinesInCenterIfOutsideViewport(a, b || a);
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
      setRootH(root.clientHeight);
      const app = appRect?.selector === appSelector ? appRect : null;
      const found = free
        ? []
        : resolve(root, at, typing, editorRef.current, [
            { frame: goalFrameRef.current, rect: app?.goal ?? null },
            { frame: frameRef.current, rect: app?.theirs ?? null },
          ]);
      const nextAll = found.map((r) => ({ x: r.x - base.left, y: r.y - base.top, w: r.w, h: r.h }));
      const next = nextAll[0] ?? null;
      const kind =
        typing || (at && ('line' in at || 'lineNo' in at))
          ? 'code'
          : at && 'app' in at && (app?.theirs || app?.goal)
            ? 'app'
            : 'other';
      if (next && kind === 'app' && lastKind.current === 'code' && lastEditorRect.current) {
        setTrail({ from: lastEditorRect.current, to: next, id: Date.now() });
      }
      if (next && kind === 'code') lastEditorRect.current = next;
      if (kind !== 'other' || lastKind.current !== 'code') lastKind.current = kind;
      setRects((prev) =>
        prev.length === nextAll.length && prev.every((p, i) => same(p, nextAll[i]))
          ? prev
          : nextAll,
      );
    };
    measure();
    const id = setInterval(measure, MEASURE_MS);
    return () => clearInterval(id);
  }, [at, typing, free, appRect, appSelector, rootRef, editorRef, frameRef, goalFrameRef]);

  useEffect(() => {
    if (!trail) return;
    const t = setTimeout(() => setTrail(null), 1600);
    return () => clearTimeout(t);
  }, [trail]);

  // Clicking around the workspace pauses the video, unless the coach is
  // waiting for exactly that.
  const { yourTurn, onHardPause, started } = tour;
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !started) return;
    const onDown = (e: PointerEvent) => {
      if (yourTurn) return;
      // The coach's card is part of this moment. Using it is not looking away.
      if (e.target instanceof Element && e.target.closest('[data-tour-card]')) return;
      onHardPause();
    };
    root.addEventListener('pointerdown', onDown);
    return () => root.removeEventListener('pointerdown', onDown);
  }, [rootRef, yourTurn, onHardPause, started]);

  // Before it starts, the coach's column holds the Play button; nothing covers the workspace. An animation
  // points with its own labels.
  // Paused, the coach's marker goes too: nothing is being shown, so nothing should point.
  if (!tour.started || tour.scene || tour.paused) return null;
  if (!rects.length && !free) return null;

  const at0 = rects[0] ?? { x: 0, y: 0, w: 0, h: 0 };
  const big = at0.w > 320 || at0.h > 200;
  // A ring is for one thing: a line, a tag, an element, a button. A whole area (the editor, the page) gets just
  // the hand, inside its top-left. The size decides, not the kind of target: a button is a region too.
  const region = !!at && 'region' in at && big;
  const ringed = !free && !region;
  // Under the thing it points at, never on it: a hand on the words hid the very words being named. Above it
  // when there is no room below.
  const below = at0.y + at0.h + 10;
  const px = region ? at0.x + 48 : at0.x + Math.min(at0.w / 2, 60);
  const py = region ? at0.y + 48 : below + 40 > rootH ? at0.y - 34 : below;

  return (
    <div className="absolute inset-0 z-50 pointer-events-none overflow-hidden">
      {ringed &&
        rects.map((r, i) => (
          <motion.div
            key={i}
            className="absolute left-0 top-0 rounded-input border-2 border-coach"
            animate={{ x: r.x - 4, y: r.y - 4, width: r.w + 8, height: r.h + 8 }}
            transition={SPRING}
          />
        ))}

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
            {/* An ink line under the gold one, so the arc reads on the dark editor and the white page. */}
            <motion.path
              d={arc(trail.from, trail.to)}
              fill="none"
              stroke="#202020"
              strokeWidth={5}
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
            <motion.path
              d={arc(trail.from, trail.to)}
              fill="none"
              stroke="#d6ad45"
              strokeWidth={2.5}
              strokeDasharray="6 5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
            {/* Where the line leaves the code. */}
            <circle
              cx={trail.from.x + trail.from.w}
              cy={trail.from.y + trail.from.h / 2}
              r={4.5}
              fill="#d6ad45"
              stroke="#202020"
              strokeWidth={1.5}
            />
          </motion.svg>
        )}
      </AnimatePresence>

      {/* What the coach is pointing at, named on the thing itself: inside the bottom of a big area's ring, and
          below a small one (above it when the ring sits low in the workspace). */}
      <AnimatePresence>
        {!free && tour.caption && (
          <motion.span
            key={tour.caption}
            className={`absolute left-0 top-0 max-w-[300px] rounded-card border border-ink/10 bg-coach-pale px-3 py-1.5 text-small font-medium text-ink shadow-dropdown ${tour.caption.startsWith('<') ? 'font-mono' : ''}`}
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              x: big ? at0.x + 16 : at0.x,
              // Bottom of a big area, clear of the coach's hand at its top-left.
              y: big
                ? at0.y + at0.h - 56
                : at0.y + at0.h + 14 > rootH - 48
                  ? at0.y - 40
                  : at0.y + at0.h + 14,
            }}
            exit={{ opacity: 0 }}
            transition={SPRING}
          >
            {tour.caption}
          </motion.span>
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
            className="absolute -left-4 -top-4 size-8 rounded-full bg-coach/40"
            animate={{ scale: [1, 1.6, 1], opacity: [0.8, 0.15, 0.8] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
          {/* A gold ring, not an arrow, so it never reads as the learner's own mouse. Centred on the point. */}
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            className="relative drop-shadow-lg"
            style={{ left: -13, top: -13 }}
            aria-hidden
          >
            <circle cx="12" cy="12" r="8.5" fill="#d6ad45" stroke="#202020" strokeWidth="2" />
            <circle cx="12" cy="12" r="3" fill="#202020" />
          </svg>
          <span className="absolute left-5 top-5">
            <CoachMark size="sm" />
          </span>
        </motion.div>
      )}
    </div>
  );
}
