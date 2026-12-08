'use client';

import { useEffect, useState, type RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { TourTarget } from '@coding-coach/content';
import type { Rect, TourView } from './types';
import { CURSOR_PATH, same, lineRangeOf, partRangesOf, resolve } from './pointerGeometry';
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
  // Everything it points at; the coach's own arrow goes on the first, a small arrow on each of the rest.
  const [rects, setRects] = useState<Rect[]>([]);
  // The workspace's height, so a label near the bottom goes above its ring instead.
  const [rootH, setRootH] = useState(0);
  const { at, also, typing } = tour;
  const free = tour.kind === 'help' && !at && !typing;

  // The preview is sandboxed, so an element's position has to be asked for, of each page on screen: one ask
  // for each thing on the pages that is lit.
  const appSelectors = typing
    ? ''
    : [at, ...(also ?? [])].flatMap((t) => (t && 'app' in t ? [t.app] : [])).join('\n');
  const [appRects, setAppRects] = useState<
    Record<string, { theirs: Rect | null; goal: Rect | null }>
  >({});

  useEffect(() => {
    if (!appSelectors) return;
    const selectors = appSelectors.split('\n');
    const onMessage = (e: MessageEvent) => {
      const d = e.data;
      if (!d?.__coach || d.type !== 'rect' || !selectors.includes(d.selector)) return;
      const side =
        e.source === frameRef.current?.contentWindow
          ? 'theirs'
          : e.source === goalFrameRef.current?.contentWindow
            ? 'goal'
            : null;
      if (!side) return;
      setAppRects((prev) => ({
        ...prev,
        [d.selector]: {
          theirs: prev[d.selector]?.theirs ?? null,
          goal: prev[d.selector]?.goal ?? null,
          [side]: d.rect,
        },
      }));
    };
    window.addEventListener('message', onMessage);
    const ask = () => {
      for (const ref of [frameRef, goalFrameRef]) {
        for (const selector of selectors) {
          ref.current?.contentWindow?.postMessage(
            { __coachCmd: true, type: 'rect', selector },
            '*',
          );
        }
      }
    };
    const id = setInterval(ask, 250);
    ask();
    return () => {
      window.removeEventListener('message', onMessage);
      clearInterval(id);
    };
  }, [appSelectors, frameRef, goalFrameRef]);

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

  useEffect(() => {
    const measure = () => {
      const root = rootRef.current;
      if (!root) return;
      const base = root.getBoundingClientRect();
      setRootH(root.clientHeight);
      const ringsOf = (t: TourTarget | undefined) => {
        const app = t && 'app' in t ? appRects[t.app] : undefined;
        return resolve(root, t, typing, editorRef.current, [
          { frame: goalFrameRef.current, rect: app?.goal ?? null },
          { frame: frameRef.current, rect: app?.theirs ?? null },
        ]);
      };
      // The rest are ringed beside the first, once they are found: never the whole area in their place.
      const extra = (also ?? []).flatMap((t) => ('app' in t && !appRects[t.app] ? [] : ringsOf(t)));
      const found = free ? [] : [...ringsOf(at), ...(typing ? [] : extra)];
      const nextAll = found.map((r) => ({ x: r.x - base.left, y: r.y - base.top, w: r.w, h: r.h }));
      setRects((prev) =>
        prev.length === nextAll.length && prev.every((p, i) => same(p, nextAll[i]))
          ? prev
          : nextAll,
      );
    };
    measure();
    const id = setInterval(measure, MEASURE_MS);
    return () => clearInterval(id);
  }, [at, also, typing, free, appRects, rootRef, editorRef, frameRef, goalFrameRef]);

  // A drag is sent once per time its cue is said; the marker then sits on the corner being pulled.
  const drag = tour.drag;
  const dragId = drag?.id;
  const dragApp = drag?.app;
  const dragBy = drag?.by;
  useEffect(() => {
    if (!dragId) return;
    frameRef.current?.contentWindow?.postMessage(
      { __coachCmd: true, type: 'drag', selector: dragApp, by: dragBy },
      '*',
    );
  }, [dragId, dragApp, dragBy, frameRef]);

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

  // The course intro points with arrows; a lesson rings what it means, with the coach's gold marker under it.
  const arrows = tour.kind === 'courseIntro';

  // Before it starts, the coach's column holds the Play button; nothing covers the workspace. An animation
  // points with its own labels. Paused, nothing is being shown, so nothing points. While the intro's coach types,
  // the typing itself is what to watch: a pointer chasing the cursor only got in the way.
  if (!tour.started || tour.scene || tour.paused || (arrows && typing)) return null;
  if (!rects.length && !free) return null;

  const at0 = rects[0] ?? { x: 0, y: 0, w: 0, h: 0 };
  const big = at0.w > 320 || at0.h > 200;
  if (!arrows)
    return (
      <Rings
        tour={tour}
        rects={rects}
        at0={at0}
        big={big}
        rootH={rootH}
        free={free}
        corner={!!drag}
      />
    );
  // A whole area (the editor, the page) gets the arrow just inside its top-left corner. The size decides, not the
  // kind of target: a button is a region too.
  const region = !!at && 'region' in at && big;
  /** Where an arrow's tip goes for `r`: under the middle of it (over it when there is no room below), so the
   *  arrow never covers the words it points at. */
  // A whole line of code: the arrow at the end of it, where the line is empty, rather than under it on the next.
  const wholeLine = !!at && (('line' in at && !at.part) || ('lineNo' in at && !at.parts?.length));
  const tipOf = (r: Rect) =>
    region
      ? { x: r.x + 28, y: r.y + 28, up: true }
      : wholeLine
        ? { x: r.x + r.w + 8, y: r.y + r.h / 2, up: true }
        : r.y + r.h + 46 > rootH
          ? { x: r.x + Math.min(r.w / 2, 60), y: r.y - 6, up: false }
          : { x: r.x + Math.min(r.w / 2, 60), y: r.y + r.h + 6, up: true };
  const tip = tipOf(at0);

  return (
    <div className="absolute inset-0 z-50 pointer-events-none overflow-hidden">
      {/* Each further piece of the same target (two halves of a tag, the goal page's copy) gets a small arrow. */}
      {!free &&
        rects.slice(1).map((r, i) => {
          const t = tipOf(r);
          return (
            <motion.div
              key={i}
              className="absolute left-0 top-0"
              animate={{ x: t.x, y: t.y }}
              transition={SPRING}
            >
              <Arrow up={t.up} size={20} />
            </motion.div>
          );
        })}

      {/* What the coach is pointing at, named on the thing itself: inside the bottom of a big area, and below a
          small one (above it when it sits low in the workspace). */}
      <AnimatePresence>
        {!free && tour.caption && (
          <motion.span
            key={tour.caption}
            className={`absolute left-0 top-0 max-w-[300px] rounded-card border border-ink/10 bg-coach-pale px-3 py-1.5 text-small font-medium text-ink shadow-dropdown ${tour.caption.startsWith('<') ? 'font-mono' : ''}`}
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              x: big ? at0.x + 16 : at0.x + 40,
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

      {/* The coach's own arrow, with the coach on it, so it never reads as the learner's mouse. */}
      {!free && (
        <motion.div
          className="absolute left-0 top-0"
          animate={{ x: tip.x, y: tip.y }}
          transition={SPRING}
        >
          <Arrow up={tip.up} size={28} />
          <span className="absolute" style={{ left: 18, top: tip.up ? 22 : -42 }}>
            <CoachMark size="sm" />
          </span>
        </motion.div>
      )}
    </div>
  );
}

/** A lesson's pointer: a ring around each thing it means, the gold marker under the first (or, for a whole area,
 *  just the marker inside its top-left), and the caption named on the thing itself. */
function Rings({
  tour,
  rects,
  at0,
  big,
  rootH,
  free,
  corner,
}: {
  tour: TourView;
  rects: Rect[];
  at0: Rect;
  big: boolean;
  rootH: number;
  free: boolean;
  /** The coach is dragging the thing's bottom-right corner: the marker sits on it and follows it. */
  corner: boolean;
}) {
  const { at } = tour;
  // A ring is for one thing: a line, a tag, an element, a button. A whole area (the editor, the page) gets just
  // the marker. The size decides, not the kind of target: a button is a region too.
  const region = !!at && 'region' in at && big;
  const ringed = !free && !region;
  // Under the thing it points at, never on it: a marker on the words hid the very words being named. Above it
  // when there is no room below.
  const below = at0.y + at0.h + 10;
  const px = corner ? at0.x + at0.w - 4 : region ? at0.x + 48 : at0.x + Math.min(at0.w / 2, 60);
  const py = corner
    ? at0.y + at0.h - 4
    : region
      ? at0.y + 48
      : below + 40 > rootH
        ? at0.y - 34
        : below;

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
        {!free && tour.caption && (
          <motion.span
            key={tour.caption}
            className={`absolute left-0 top-0 max-w-[300px] rounded-card border border-ink/10 bg-coach-pale px-3 py-1.5 text-small font-medium text-ink shadow-dropdown ${tour.caption.startsWith('<') ? 'font-mono' : ''}`}
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              x: big ? at0.x + 16 : at0.x,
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
          {/* A gold dot, not an arrow, so it never reads as the learner's own mouse. Centred on the point. */}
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

/** The course intro's arrow, its tip at the point it is placed on: pointing up at what is above it, or down at what is
 *  below. Gold with a dark edge, so it reads on the dark editor and on a white page alike. */
function Arrow({ up, size }: { up: boolean; size: number }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="absolute drop-shadow-lg"
      // The tip sits at (3, 2) of the drawing, or at (21, 22) once it is turned to point down.
      style={
        up
          ? { left: -size * 0.125, top: -size * 0.083 }
          : { left: -size * 0.875, top: -size * 0.917, rotate: 180 }
      }
      animate={{ y: up ? [0, 3, 0] : [0, -3, 0] }}
      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden
    >
      <path
        d={CURSOR_PATH}
        fill="#d6ad45"
        stroke="#202020"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}
