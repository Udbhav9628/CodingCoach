'use client';

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  type MotionValue,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import { EditorWindow, WINDOW_H } from './EditorWindow';
import { FeatureRow } from './FeatureRow';
import { HeroActions, HeroCopy } from './HeroCopy';
import { LedgerlinePreview } from './LedgerlinePreview';
import { WalkthroughControls } from './WalkthroughControls';
import { useDemoStop } from './useDemoStop';
import { useHeroWalkthrough } from './useHeroWalkthrough';

// The move from rest to landed is one timed animation, never scrubbed by the scroll, so the
// stage is always either at rest or landed and can't be left half way. Where things happen along
// it, as a fraction of it:
const LIFT: [number, number] = [0.04, 0.72]; // the window straightens, moves to the centre and lands
const CLEAR: [number, number] = [0, 0.28]; // the copy, the note and the feature row make way
const SETTLE: [number, number] = [0.66, 0.8]; // the heading and controls arrive
const PLAY_FROM = 0.7;
const MOVE_S = 1.1; // how long the whole move takes
const MOVE_EASE = [0.65, 0, 0.35, 1] as const;
// How far down the page (px) starts the move, and how far back up undoes it. Two points, so a
// scroll that stops right on one doesn't flip the stage back and forth.
const LAND_AT = 40;
const REST_AT = 12;
const STOP_AT = LAND_AT * 3; // where a hard scroll halts for the walkthrough, px down the page

const LAND_MAX = 1.3; // how far the landed window may grow past its drawn size
const REST_TILT = { x: 7, y: -13 }; // degrees the resting window is turned, as in a product shot
const PERSPECTIVE = 1800;
const PREVIEW_W = 880; // the app is drawn this wide, past its own phone layout, then scaled down
// Room the landed window leaves for the heading above it and the controls below.
const LAND_TOP = 84;
const LAND_BOTTOM = 72;
const GUTTER = 32; // the stage's side padding
const NOTE_H = 76; // room under the resting window for the handwritten note
const SPARK_ROOM = 40; // room above and right of the resting window for its sparks

interface Geometry {
  restX: number;
  restY: number;
  restScale: number;
  landY: number;
  landScale: number;
}

const START: Geometry = { restX: 0, restY: 0, restScale: 1, landY: LAND_TOP, landScale: 1 };

// A piece that moves or fades with the scroll is drawn once and then only moved by the graphics
// card. Without this each frame repaints it, and whatever it overlaps.
const OWN_LAYER = '[will-change:transform,opacity]';

const mix = (from: number, to: number, k: number) => from + (to - from) * k;
const span = (p: number, [from, to]: [number, number]) =>
  Math.min(1, Math.max(0, (p - from) / (to - from)));
const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

const REDUCED = '(prefers-reduced-motion: reduce)';
function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
/** Read through an external store so the server's guess (motion allowed) hydrates cleanly. */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

/** Desktop hero. With reduced motion nothing is pinned: the copy, then the window laid flat. */
export function HeroStage() {
  const reduced = usePrefersReducedMotion();
  if (reduced) return <FlatStage />;
  return <ScrollStage />;
}

function FlatStage() {
  const walkthrough = useHeroWalkthrough(true);
  return (
    <div className="mx-auto max-w-6xl px-6 pb-20 pt-12">
      <HeroCopy
        actions={
          <HeroActions
            onWatchDemo={() => document.getElementById('demo')?.scrollIntoView({ block: 'start' })}
          />
        }
      />
      <FeatureRow className="mt-12" />
      <div id="demo" className="mt-12 scroll-mt-20 space-y-2">
        <WalkthroughWindow walkthrough={walkthrough} />
        <WalkthroughControls walkthrough={walkthrough} />
      </div>
    </div>
  );
}

/** The editor with the walkthrough wired into it: the coach drives the app and the code follows. */
function WalkthroughWindow({
  walkthrough,
}: {
  walkthrough: ReturnType<typeof useHeroWalkthrough>;
}) {
  return (
    <EditorWindow
      file={walkthrough.run || !walkthrough.playing ? walkthrough.step.code.file : 'index.html'}
      line={walkthrough.run || !walkthrough.playing ? walkthrough.step.code.line : null}
      caption={walkthrough.run || !walkthrough.playing ? walkthrough.caption : null}
      preview={
        <LedgerlinePreview
          virtualWidth={PREVIEW_W}
          run={walkthrough.run}
          onActionsDone={walkthrough.onActionsDone}
          onTouch={walkthrough.onTouch}
        />
      }
    />
  );
}

/** The handwritten aside under the resting window, pointing up at it. */
function HandNote() {
  return (
    <div className="flex items-start gap-2 pl-[12%]" aria-hidden>
      <svg viewBox="0 0 64 44" className="h-11 w-16 shrink-0 text-ink" fill="none">
        <path
          d="M60 34C40 40 18 36 10 8M3 15l7-9 7 8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="mt-5 -rotate-3 font-hand text-[24px] leading-none text-ink">
        Write code and see the result instantly
      </span>
    </div>
  );
}

/**
 * Three short strokes fanning out from just off the window's top-right corner, the way a
 * hand-drawn "look here" would. The SVG's bottom-left is the corner: (0, 80) in its own units.
 */
function Sparks({ opacity }: { opacity: MotionValue<number> }) {
  return (
    <motion.svg
      style={{ opacity }}
      viewBox="0 0 80 80"
      className="pointer-events-none absolute -right-20 -top-20 size-20 text-butter"
      fill="none"
      aria-hidden
    >
      <path
        d="M6 62L2 32M18 64L40 42M22 76l34-4"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}

/**
 * The editor window rests beside the copy, turned like a product shot. Scrolling pins the stage
 * while it straightens, moves to the centre and grows; once it has landed the coach walks
 * through the app. It is one element the whole way: laid out where it lands, and moved back to
 * its resting slot by however far the scroll has left to go.
 */
function ScrollStage() {
  const stage = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const geometry = useMotionValue<Geometry>(START);

  const { scrollY } = useScroll();
  const p = useMotionValue(0);
  const heading = useRef<0 | 1>(0);
  useMotionValueEvent(scrollY, 'change', (v) => {
    const to = v > LAND_AT ? 1 : v < REST_AT ? 0 : heading.current;
    if (to === heading.current) return;
    heading.current = to;
    animate(p, to, { duration: MOVE_S, ease: MOVE_EASE });
  });

  // Measured before the first paint after hydration, so the window is never drawn in the wrong place.
  useLayoutEffect(() => {
    const box = stage.current;
    const cell = column.current;
    const place = slot.current;
    const home = screen.current;
    if (!box || !cell || !place || !home) return;
    const measure = () => {
      const width = home.clientWidth;
      const room = box.clientHeight - LAND_TOP - LAND_BOTTOM;
      const landScale = Math.min((box.clientWidth - GUTTER * 2) / width, room / WINDOW_H, LAND_MAX);
      const landY = LAND_TOP + Math.max(0, room - WINDOW_H * landScale) / 2;
      // The resting slot has the window's shape, as large as its column allows.
      const restW = Math.min(
        cell.clientWidth - SPARK_ROOM,
        ((cell.clientHeight - NOTE_H - SPARK_ROOM) * width) / WINDOW_H,
      );
      box.style.setProperty('--rest-w', `${restW}px`);
      box.style.setProperty('--rest-h', `${(restW * WINDOW_H) / width}px`);
      box.style.setProperty('--land-top', `${landY}px`);
      box.style.setProperty('--land-bottom', `${landY + WINDOW_H * landScale}px`);
      box.style.setProperty('--land-width', `${width * landScale}px`);
      const outer = home.getBoundingClientRect();
      const inner = place.getBoundingClientRect();
      const restScale = inner.width / width;
      geometry.set({
        // The window scales about its top centre, so a smaller one starts further in.
        restX: inner.left - outer.left - (width * (1 - restScale)) / 2,
        restY: inner.top - outer.top,
        restScale,
        landY,
        landScale,
      });
    };
    measure();
    // The server can't measure, so its HTML has no resting place for the window: it, its note and
    // its sparks stay hidden until now, and fade in already in place.
    box.style.setProperty('--stage-ready', '1');
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [geometry]);

  const lift = useTransform(() => easeInOut(span(p.get(), LIFT)));
  const x = useTransform(() => mix(geometry.get().restX, 0, lift.get()));
  const y = useTransform(() => mix(geometry.get().restY, geometry.get().landY, lift.get()));
  const scale = useTransform(() =>
    mix(geometry.get().restScale, geometry.get().landScale, lift.get()),
  );
  const rotateX = useTransform(() => mix(REST_TILT.x, 0, lift.get()));
  const rotateY = useTransform(() => mix(REST_TILT.y, 0, lift.get()));
  const clearOpacity = useTransform(p, CLEAR, [1, 0]);
  const copyX = useTransform(p, CLEAR, [0, -60]);
  const clearPointer = useTransform(p, (v) => (v > CLEAR[1] / 2 ? 'none' : 'auto'));
  const settleOpacity = useTransform(p, SETTLE, [0, 1]);
  const settleY = useTransform(p, SETTLE, [12, 0]);

  useDemoStop(STOP_AT);
  const watchDemo = () => window.scrollTo({ top: STOP_AT, behavior: 'smooth' });

  return (
    // Pinned only until the walkthrough's stop: past it, the landed window scrolls away with the
    // page, and comes back the same way, so no stretch of scrolling leaves the screen unchanged.
    <div style={{ height: `calc(100svh - 4rem + ${STOP_AT}px)` }}>
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
        <div ref={stage} className="relative mx-auto h-full max-w-page">
          <div className="grid h-full grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] grid-rows-[minmax(0,1fr)_auto] items-center gap-x-12 gap-y-6 px-8 pb-8 pt-6">
            <motion.div
              style={{ opacity: clearOpacity, x: copyX, pointerEvents: clearPointer }}
              className={OWN_LAYER}
            >
              <HeroCopy actions={<HeroActions onWatchDemo={watchDemo} />} />
            </motion.div>

            <div
              ref={column}
              className="flex h-full flex-col items-center justify-center"
              style={{ paddingTop: SPARK_ROOM, paddingRight: SPARK_ROOM }}
            >
              <div
                ref={slot}
                className="relative"
                style={{ width: 'var(--rest-w, 100%)', height: 'var(--rest-h, 0px)' }}
              />
              <div
                className="w-full transition-opacity duration-300"
                style={{ opacity: 'var(--stage-ready, 0)' }}
              >
                <motion.div
                  style={{ opacity: clearOpacity, height: NOTE_H }}
                  className={`w-full pt-4 ${OWN_LAYER}`}
                >
                  <HandNote />
                </motion.div>
              </div>
            </div>

            <motion.div
              style={{ opacity: clearOpacity }}
              className={`col-span-2 border-t border-line pt-6 ${OWN_LAYER}`}
            >
              <FeatureRow />
            </motion.div>
          </div>

          <motion.h2
            style={{
              opacity: settleOpacity,
              y: settleY,
              top: 'calc(var(--land-top, 84px) - 56px)',
            }}
            className={`absolute inset-x-8 text-center text-[24px] font-semibold tracking-[-0.01em] text-ink ${OWN_LAYER}`}
          >
            Watch the coach walk through the app you&apos;ll build
          </motion.h2>

          <StageDemo
            screen={screen}
            p={p}
            lift={lift}
            transform={{ x, y, scale, rotateX, rotateY }}
            settleOpacity={settleOpacity}
          />
        </div>
      </div>
    </div>
  );
}

interface StageDemoProps {
  screen: React.RefObject<HTMLDivElement | null>;
  p: MotionValue<number>;
  lift: MotionValue<number>;
  transform: Record<'x' | 'y' | 'scale' | 'rotateX' | 'rotateY', MotionValue<number>>;
  settleOpacity: MotionValue<number>;
}

/**
 * The window and its controls: everything that redraws as the walkthrough plays. It is its own
 * component so that a playing walkthrough re-renders these and not the copy.
 */
function StageDemo({ screen, p, lift, transform, settleOpacity }: StageDemoProps) {
  const [landed, setLanded] = useState(false);
  const walkthrough = useHeroWalkthrough(landed);
  useMotionValueEvent(p, 'change', (v) => setLanded(v >= PLAY_FROM));

  // Until it lands the window is kept as one picture and moved, which is cheap; landed, it is
  // drawn afresh at its real size, so the text is sharp where it is read.
  const willChange = useTransform(() => (lift.get() < 1 ? 'transform' : 'auto'));
  // At rest the app is only a picture, and the page scrolls over it; landed, it is the visitor's.
  const screenPointer = useTransform(() => (lift.get() > 0.98 ? 'auto' : 'none'));
  const settlePointer = useTransform(p, (v) => (v > SETTLE[0] ? 'auto' : 'none'));
  const sparkOpacity = useTransform(lift, [0, 0.25], [1, 0]);
  const { x, y, scale, rotateX, rotateY } = transform;

  return (
    <>
      <div
        ref={screen}
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto w-[calc(100%-4rem)] max-w-[1104px] transition-opacity duration-300"
        style={{ opacity: 'var(--stage-ready, 0)' }}
      >
        <motion.div
          style={{
            x,
            y,
            scale,
            willChange,
            pointerEvents: screenPointer,
            transformOrigin: 'top center',
          }}
        >
          {/* The turn is the inner element's own, so it is even wherever the window is. */}
          <motion.div
            style={{
              rotateX,
              rotateY,
              transformPerspective: PERSPECTIVE,
              transformOrigin: 'center center',
            }}
            className="relative rounded-panel shadow-panel"
          >
            <Sparks opacity={sparkOpacity} />
            <WalkthroughWindow walkthrough={walkthrough} />
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        style={{
          opacity: settleOpacity,
          pointerEvents: settlePointer,
          top: 'calc(var(--land-bottom, 640px) + 10px)',
          width: 'var(--land-width, 100%)',
        }}
        className={`absolute inset-x-0 mx-auto ${OWN_LAYER}`}
      >
        <WalkthroughControls walkthrough={walkthrough} />
      </motion.div>
    </>
  );
}
