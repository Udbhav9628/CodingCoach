'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  type MotionValue,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { HeroActions, HeroCopy } from './HeroCopy';
import { DemoControlBar, DemoWindow, HeroDemo, SEAM, WINDOW_H, useHeroDemo } from './HeroDemo';
import { MAC_H, MAC_LID_H, MAC_LID_TAPER, MAC_W, MacBookDeck } from './MacBook';
import { PathStrip } from './PathStrip';

// Where things happen along the pinned scroll, as a fraction of it.
const LIFT: [number, number] = [0.04, 0.72]; // the screen leaves the laptop and lands
const CLEAR: [number, number] = [0, 0.28]; // the copy and the desk props get out of its way
const SINK: [number, number] = [0.06, 0.5]; // the laptop's body drops away
const SETTLE: [number, number] = [0.66, 0.8]; // the heading and controls arrive
const PLAY_FROM = 0.7;

const MAC_MAX = 1.35; // how far the laptop may grow past its drawn size
const LAND_MAX = 1.3; // and the landed screen past the demo's own size
const BEZEL = 16; // the black surround, as thick against the glass as a real lid's
const SCREEN_H = WINDOW_H + BEZEL * 2;
const TILT = -28; // degrees the screen leans back at rest, seen from above
const LEAN = (Math.abs(TILT) * Math.PI) / 180;
// How far away the eye is, for the screen's foot to look as much narrower as the lid tapers.
const PERSPECTIVE = (SCREEN_H * Math.sin(LEAN) * MAC_LID_TAPER) / (1 - MAC_LID_TAPER);
// How tall the leaning screen looks: shortened by the lean, then by its foot being further off.
const LEANING_H = SCREEN_H * Math.cos(LEAN) * MAC_LID_TAPER;
// Room the landed screen leaves for the heading above it, and the controls and path below.
const LAND_TOP = 84;
const LAND_BOTTOM = 104;
const GUTTER = 32; // the stage's side padding

interface Geometry {
  restX: number;
  restY: number;
  restScaleX: number;
  restScaleY: number;
  landY: number;
  landScale: number;
}

const START: Geometry = {
  restX: 0,
  restY: 0,
  restScaleX: 1,
  restScaleY: 1,
  landY: LAND_TOP,
  landScale: 1,
};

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

/** Desktop hero. With reduced motion nothing is pinned: the copy, then the demo laid flat. */
export function HeroStage() {
  const reduced = usePrefersReducedMotion();
  if (reduced) {
    return (
      <div className="mx-auto max-w-6xl px-6 pb-20 pt-12">
        <HeroCopy actions={<HeroActions onWatchDemo={() => scrollToId('demo')} />} />
        <div id="demo" className="mt-10 scroll-mt-20">
          <HeroDemo />
        </div>
      </div>
    );
  }
  return <ScrollStage />;
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ block: 'start' });
}

/**
 * The laptop holds the demo, still. Scrolling pins the stage while the screen lifts out of the
 * laptop, straightens, and grows to full size; once it has landed the demo plays. It is one
 * element the whole way: laid out where it lands, and moved back to the laptop's screen slot by
 * however far the scroll has left to go.
 */
function ScrollStage() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const geometry = useMotionValue<Geometry>(START);

  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 220, damping: 34, mass: 0.35 });

  useEffect(() => {
    const box = stage.current;
    const cell = column.current;
    const place = slot.current;
    const home = screen.current;
    if (!box || !cell || !place || !home) return;
    const measure = () => {
      const width = home.clientWidth;
      const room = box.clientHeight - LAND_TOP - LAND_BOTTOM;
      const landScale = Math.min((box.clientWidth - GUTTER * 2) / width, room / SCREEN_H, LAND_MAX);
      const landY = LAND_TOP + Math.max(0, room - SCREEN_H * landScale) / 2;
      // The laptop fills its column, so size it before reading where its screen stands.
      const fit = Math.min(cell.clientWidth / MAC_W, cell.clientHeight / MAC_H, MAC_MAX);
      box.style.setProperty('--mac-scale', String(fit));
      box.style.setProperty('--land-top', `${landY}px`);
      box.style.setProperty('--land-bottom', `${landY + SCREEN_H * landScale}px`);
      box.style.setProperty('--land-width', `${width * landScale}px`);
      const outer = home.getBoundingClientRect();
      const inner = place.getBoundingClientRect();
      const restScaleX = inner.width / width;
      geometry.set({
        // The screen scales about its top centre, so a narrower one starts further in.
        restX: inner.left - outer.left - (width * (1 - restScaleX)) / 2,
        restY: inner.top - outer.top,
        restScaleX,
        // Squashed so that, leaning, it reaches from its top edge down onto the hinge.
        restScaleY: inner.height / LEANING_H,
        landY,
        landScale,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [geometry]);

  const lift = useTransform(() => easeInOut(span(p.get(), LIFT)));
  const x = useTransform(() => mix(geometry.get().restX, 0, lift.get()));
  const y = useTransform(() => mix(geometry.get().restY, geometry.get().landY, lift.get()));
  const scaleX = useTransform(() =>
    mix(geometry.get().restScaleX, geometry.get().landScale, lift.get()),
  );
  const scaleY = useTransform(() =>
    mix(geometry.get().restScaleY, geometry.get().landScale, lift.get()),
  );
  const rotateX = useTransform(() => mix(TILT, 0, lift.get()));
  const clearOpacity = useTransform(p, CLEAR, [1, 0]);
  const copyX = useTransform(p, CLEAR, [0, -60]);
  const clearPointer = useTransform(p, (v) => (v > CLEAR[1] / 2 ? 'none' : 'auto'));
  const bodyY = useTransform(p, SINK, [0, 260]);
  const bodyOpacity = useTransform(p, SINK, [1, 0]);
  const settleOpacity = useTransform(p, SETTLE, [0, 1]);
  const settleY = useTransform(p, SETTLE, [12, 0]);

  const watchDemo = () => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: top + (el.offsetHeight - window.innerHeight) * 0.9,
      behavior: 'smooth',
    });
  };

  return (
    <div ref={track} className="h-[210vh]">
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
        <div ref={stage} className="relative mx-auto h-full max-w-[1400px]">
          <div className="grid h-full grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] grid-rows-[minmax(0,1fr)] items-center gap-10 px-8 pb-24 pt-8">
            <motion.div
              style={{ opacity: clearOpacity, x: copyX, pointerEvents: clearPointer }}
              className={OWN_LAYER}
            >
              <HeroCopy actions={<HeroActions onWatchDemo={watchDemo} />} />
            </motion.div>

            <div ref={column} className="flex h-full items-center justify-center">
              {/* Drawn at one size and scaled to fit, so its keys keep their proportions. */}
              <div
                style={{
                  width: `calc(${MAC_W}px * var(--mac-scale, 1))`,
                  height: `calc(${MAC_H}px * var(--mac-scale, 1))`,
                }}
              >
                <div
                  className="relative origin-top-left"
                  style={{ width: MAC_W, height: MAC_H, scale: 'var(--mac-scale, 1)' }}
                >
                  {/* Where the screen stands: its foot just over the deck's back edge. */}
                  <div
                    ref={slot}
                    className="invisible absolute inset-x-0 top-0"
                    style={{ height: MAC_LID_H + 6 }}
                  />
                  <motion.div
                    style={{ y: bodyY, opacity: bodyOpacity, paddingTop: MAC_LID_H }}
                    className={OWN_LAYER}
                  >
                    <MacBookDeck />
                  </motion.div>
                </div>
              </div>
            </div>
          </div>

          <motion.h2
            style={{
              opacity: settleOpacity,
              y: settleY,
              top: 'calc(var(--land-top, 84px) - 56px)',
            }}
            className={`absolute inset-x-8 text-center text-[24px] font-semibold tracking-[-0.01em] text-site-ink ${OWN_LAYER}`}
          >
            Watch one shop get built, from the first line to a live link
          </motion.h2>

          <StageDemo
            screen={screen}
            p={p}
            lift={lift}
            transform={{ x, y, scaleX, scaleY, rotateX }}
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
  transform: Record<'x' | 'y' | 'scaleX' | 'scaleY' | 'rotateX', MotionValue<number>>;
  settleOpacity: MotionValue<number>;
}

/**
 * The screen, its controls and the course path: everything that redraws as the demo plays. It
 * is its own component so that a playing demo re-renders these and not the laptop and the copy.
 */
function StageDemo({ screen, p, lift, transform, settleOpacity }: StageDemoProps) {
  const [landed, setLanded] = useState(false);
  const [active, setActive] = useState(false);
  const demo = useHeroDemo(active);

  const everPlayed = useRef(false);
  useMotionValueEvent(p, 'change', (v) => {
    const now = v >= PLAY_FROM;
    setLanded(now);
    if (!now) return setActive(false);
    if (everPlayed.current) return setActive(true);
    // First landing: let the still frame fade out before the demo starts from its beginning.
    everPlayed.current = true;
    window.setTimeout(() => setActive(true), SEAM);
  });

  // Until it lands the screen is kept as one picture and moved, which is cheap; landed, it is
  // drawn afresh at its real size, so the text is sharp where it is read.
  const willChange = useTransform(() => (lift.get() < 1 ? 'transform' : 'auto'));
  const settlePointer = useTransform(p, (v) => (v > SETTLE[0] ? 'auto' : 'none'));
  const { x, y, scaleX, scaleY, rotateX } = transform;

  return (
    <>
      <div
        ref={screen}
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto w-[calc(100%-4rem)] max-w-[1104px]"
      >
        <motion.div style={{ x, y, scaleX, scaleY, willChange, transformOrigin: 'top center' }}>
          {/* The lean is the inner element's own, so it is even wherever the screen is. */}
          <motion.div
            style={{
              rotateX,
              transformPerspective: PERSPECTIVE,
              height: SCREEN_H,
              padding: BEZEL,
              transformOrigin: 'top center',
            }}
            className="relative rounded-[28px] bg-mac-bezel"
          >
            {/* Standing on the deck it casts nothing; the shadow comes in as it leaves. */}
            <motion.div
              style={{ opacity: lift }}
              className={`absolute inset-0 -z-10 rounded-[28px] shadow-[0_24px_60px_-20px_rgba(40,25,10,0.5)] ${OWN_LAYER}`}
            />
            <DemoWindow frame={demo.frame} faded={demo.atSeam || (landed && !demo.clock.started)} />
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        style={{
          opacity: settleOpacity,
          pointerEvents: settlePointer,
          top: 'calc(var(--land-bottom, 640px) + 6px)',
          width: 'var(--land-width, 100%)',
        }}
        className={`absolute inset-x-0 mx-auto ${OWN_LAYER}`}
      >
        <DemoControlBar demo={demo} always />
      </motion.div>

      <div className="absolute inset-x-8 bottom-8">
        <PathStrip stage={demo.frame.stage} done={demo.frame.preview.live} />
      </div>
    </>
  );
}
