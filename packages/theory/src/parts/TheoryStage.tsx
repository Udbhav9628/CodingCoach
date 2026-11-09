'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { BeatPanel, BeatPanelRow } from '@coding-coach/content';
import { RowPanel } from './RowPanel';
import { FIRST_AT, GROUP_MS, POINT_AFTER } from '../constants';

// Owns the receipt across beats: drawn inside a beat, each advance redrew it and dropped earlier
// rows. Fills are cumulative, so stepping back keeps a row the learner already worked out.

export const TheoryStageContext = createContext<{ ready: boolean } | null>(null);
export function useTheoryStage() {
  return useContext(TheoryStageContext);
}

interface Props {
  panel: BeatPanel;
  reached: string[];
  onReady?: (ready: boolean) => void;
}

function merge(prev: string[], add: string[]) {
  const fresh = add.filter((id) => !prev.includes(id));
  return fresh.length ? [...prev, ...fresh] : prev;
}

export function TheoryStage({ panel, reached, onReady }: Props) {
  const [revealed, setRevealed] = useState<string[]>([]);
  const [earned, setEarned] = useState<{ filled: string[]; tagged: string[] }>({
    filled: [],
    tagged: [],
  });

  // Reset in render, not an effect: a ring left from the previous beat points at nothing.
  const [arrival, setArrival] = useState({ panel, pointing: false });
  if (arrival.panel !== panel) setArrival({ panel, pointing: false });

  useEffect(() => {
    const fresh = panel.rows.map((r) => r.id).filter((id) => !revealed.includes(id));
    const groups = panel.reveal
      ? panel.reveal.map((g) => g.filter((id) => fresh.includes(id))).filter((g) => g.length)
      : fresh.length
        ? [fresh]
        : [];

    const timers = groups.map((g, i) =>
      setTimeout(() => setRevealed((prev) => merge(prev, g)), FIRST_AT + i * GROUP_MS),
    );
    const settles = groups.length ? FIRST_AT + (groups.length - 1) * GROUP_MS + POINT_AFTER : 0;
    timers.push(
      setTimeout(() => {
        setArrival({ panel, pointing: true });
        onReady?.(true);
      }, settles),
    );
    return () => timers.forEach(clearTimeout);
    // `revealed` and `onReady` are intentionally excluded: re-running the
    // arrival because a row landed (or a parent re-rendered) would restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panel]);

  // Folded into state in render, so the row fills on this render rather than a frame later.
  const filled = merge(
    earned.filled,
    panel.rows.filter((r) => r.after && reached.includes(r.after)).map((r) => r.id),
  );
  const tagged = merge(
    earned.tagged,
    panel.rows.filter((r) => r.tagAfter && reached.includes(r.tagAfter)).map((r) => r.id),
  );
  if (filled !== earned.filled || tagged !== earned.tagged) setEarned({ filled, tagged });

  const rows: BeatPanelRow[] = panel.rows.map((r) => {
    const isFilled = !r.after || filled.includes(r.id);
    const showTag = !!r.tag && (!r.tagAfter || tagged.includes(r.id));
    return {
      ...r,
      value: isFilled ? r.value : undefined,
      working: isFilled ? r.working : undefined,
      tag: showTag ? r.tag : undefined,
    };
  });

  return (
    <RowPanel
      title={panel.title}
      icon={panel.icon}
      rows={rows}
      revealed={revealed}
      point={arrival.pointing ? panel.point : undefined}
    />
  );
}
