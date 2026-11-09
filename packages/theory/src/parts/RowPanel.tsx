'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE } from '@coding-coach/ui';
import type { BeatPanelRow } from '@coding-coach/content';
import { READ_MS, FLY_MS } from '../constants';

// Each row flies once: stepping back shows a receipt already worked out.

interface RowPanelProps {
  title?: string;
  icon?: string;
  rows: BeatPanelRow[];
  revealed?: string[];
  point?: string;
}

const SPRING = { type: 'spring', stiffness: 460, damping: 22 } as const;

interface Ghost {
  key: string;
  text: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  delay: number;
}
interface Flight {
  id: string;
  sources: string[];
  ghosts: Ghost[];
}

function EmptySlot() {
  return (
    <span className={`inline-block w-16 border-b-2 border-dashed border-border align-middle`}>
      &nbsp;
    </span>
  );
}

function Row({
  row,
  pointed,
  reading,
  pending,
  slotRef,
}: {
  row: BeatPanelRow;
  pointed: boolean;
  reading: boolean;
  pending: boolean;
  slotRef: (el: HTMLDivElement | null) => void;
}) {
  const derived = !!row.working;
  const showValue = !pending && row.value !== undefined;

  const valueTone = derived ? 'text-primary' : 'text-text-high';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.34, ease: EASE }}
    >
      {}
      <motion.div
        animate={
          pointed
            ? {
                outlineColor: [
                  'rgba(122,162,247,0.95)',
                  'rgba(122,162,247,0.22)',
                  'rgba(122,162,247,0.95)',
                ],
              }
            : {}
        }
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        style={
          pointed
            ? { outlineWidth: 2, outlineStyle: 'solid', outlineOffset: 3, borderRadius: 10 }
            : undefined
        }
        className={`px-1 py-2.5 ${
          row.dividerAbove ? 'border-t border-dashed border-border/60' : ''
        }`}
      >
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[13px] text-text-low truncate">{row.label}</span>

          <div ref={slotRef} className="flex items-baseline gap-2.5">
            <AnimatePresence>
              {row.working && showValue && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4 }}
                  className="font-mono text-[11px] text-white/30 tabular-nums"
                >
                  {row.working}
                </motion.span>
              )}
            </AnimatePresence>

            {showValue ? (
              <motion.span
                // `reading` keyframes the source values as they're read. The
                // value never leaves — a copy of it does.
                initial={{ y: 12, opacity: 0, scale: 0.7 }}
                animate={
                  reading
                    ? { y: 0, opacity: 1, scale: [1, 1.14, 1] }
                    : { y: 0, opacity: 1, scale: 1 }
                }
                transition={reading ? { duration: 0.5, ease: EASE } : SPRING}
                className={`font-mono font-bold tabular-nums text-[16px] ${valueTone}`}
              >
                {row.value}
              </motion.span>
            ) : (
              <EmptySlot />
            )}
          </div>
        </div>

        <div className="h-4 flex justify-end">
          <AnimatePresence>
            {row.tag && (
              <motion.span
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="rounded-full bg-emerald-400/10 px-2 py-[1px] font-mono text-[10px] font-semibold text-emerald-300/90"
              >
                {row.tag}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function RowPanel({ title, icon, rows, revealed, point }: RowPanelProps) {
  const isShown = (id: string) => (revealed ? revealed.includes(id) : true);
  const shown = rows.filter((r) => isShown(r.id));

  const rowText = new Map(shown.map((r) => [r.id, r.value]));

  const boxRef = useRef<HTMLDivElement>(null);
  const slots = useRef(new Map<string, HTMLDivElement>());
  const [flight, setFlight] = useState<Flight | null>(null);
  const [flown, setFlown] = useState<string[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // A row that has just gained an amount AND says where it came from takes off
  // — once, ever. Decided here in render rather than in an effect, so the effect
  // below only has to run the clock. One at a time: a row waits its turn.
  const waiting = flight
    ? null
    : shown.find((r) => r.from?.length && r.value !== undefined && !flown.includes(r.id));
  if (waiting) {
    setFlown([...flown, waiting.id]);
    setFlight({
      id: waiting.id,
      sources: (waiting.from ?? []).filter((sid) =>
        shown.some((r) => r.id === sid && r.value !== undefined),
      ),
      ghosts: [],
    });
  }

  const inFlight = flight && flight.ghosts.length === 0 ? flight : null;
  useEffect(() => {
    if (!inFlight) return;
    const { id, sources } = inFlight;
    const t = setTimeout(() => {
      // Measured at take-off, not at render: the rows have settled by now, so
      // the copies leave from exactly where the learner is looking.
      const box = boxRef.current?.getBoundingClientRect();
      const target = slots.current.get(id)?.getBoundingClientRect();
      const ghosts: Ghost[] = [];
      if (box && target) {
        sources.forEach((sid, i) => {
          const el = slots.current.get(sid)?.getBoundingClientRect();
          const text = rowText.get(sid);
          if (!el || text === undefined) return;
          ghosts.push({
            key: sid,
            text,
            // Take off from ON TOP of the source amount, so what leaves is
            // visibly a copy of it peeling away — not a second number
            // appearing from beside it.
            from: { x: el.left - box.left, y: el.top - box.top },
            // They land side by side where the working will be written, just
            // left of the amount that's about to exist.
            to: { x: target.left - box.left + i * 34 - 6, y: target.top - box.top },
            delay: i * 0.12,
          });
        });
      }
      // Nothing measurable to fly (a source that isn't on screen) — then the
      // amount just lands. An animation that can't be drawn must never leave
      // the row stuck on its blank.
      if (!ghosts.length) {
        setFlight(null);
        return;
      }
      setFlight({ id, sources, ghosts });
      timers.current.push(setTimeout(() => setFlight(null), FLY_MS));
    }, READ_MS);
    timers.current.push(t);
    return () => clearTimeout(t);
    // `rowText` is a snapshot of the amounts as they were when this flight was
    // decided; re-running on every render would restart it mid-air.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inFlight]);

  return (
    <div
      ref={boxRef}
      className="relative flex flex-col bg-surface border border-border/70 rounded-xl overflow-hidden shadow-lg w-full"
    >
      {(title || icon) && (
        <div className="px-5 py-3.5 border-b border-border/60 bg-white/[0.02] flex items-center gap-2.5">
          {icon && <span className="text-[16px]">{icon}</span>}
          {title && (
            <span className="text-[11px] font-bold uppercase tracking-widest text-text-low">
              {title}
            </span>
          )}
        </div>
      )}

      <motion.div layout className="px-4 py-1">
        <AnimatePresence initial={false}>
          {shown.map((row) => (
            <Row
              key={row.id}
              row={row}
              pointed={point === row.id}
              reading={!!flight?.sources.includes(row.id)}
              pending={flight?.id === row.id}
              slotRef={(el) => {
                if (el) slots.current.set(row.id, el);
                else slots.current.delete(row.id);
              }}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Above the rows, so a row's clipping can't cut a copy in half. */}
      <AnimatePresence>
        {flight?.ghosts.map((g) => (
          <motion.span
            key={`${flight.id}-${g.key}`}
            initial={{ x: g.from.x, y: g.from.y, opacity: 0, scale: 0.9 }}
            animate={{ x: g.to.x, y: g.to.y, opacity: [0, 1, 1], scale: [0.9, 1, 0.72] }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: FLY_MS / 1000, delay: g.delay, ease: EASE }}
            style={{ position: 'absolute', left: 0, top: 0 }}
            className="pointer-events-none font-mono text-[15px] font-bold tabular-nums text-primary drop-shadow-[0_0_10px_rgba(122,162,247,0.55)]"
          >
            {g.text}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}
