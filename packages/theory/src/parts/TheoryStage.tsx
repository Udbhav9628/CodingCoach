'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { BeatPanel } from '@coding-coach/content';
import { RowPanel, type PanelRow } from './RowPanel';

// Owns the receipt across beats. Rendering it inside a beat redrew a new receipt on every advance, and a later beat silently dropped earlier rows. Reveal and fills are cumulative, and fills are not reset from the per-beat milestone map, so stepping back keeps a row the learner already worked out. `after` / `tagAfter` resolve against the current beat's milestones, so a row can sit blank until it is earned.

const FIRST_AT = 260;
const GROUP_MS = 420;
const POINT_AFTER = 260;

// Beats that gate on the artifact (PredictBeat holds its options back until the
// thing it's asking about has landed) read this instead of owning the panel.
export const TheoryStageContext = createContext<{ ready: boolean } | null>(null);
export function useTheoryStage() {
  return useContext(TheoryStageContext);
}

interface Props {
  panel: BeatPanel;
  reached: string[]; // milestones the current beat has emitted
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

  // Reset the ring the moment the beat changes, in render rather than in an
  // effect — a ring left over from the previous beat points at nothing.
  const [arrival, setArrival] = useState({ panel, pointing: false });
  if (arrival.panel !== panel) setArrival({ panel, pointing: false });

  // Rows this beat introduces arrive in their authored groups; rows it inherits
  // are already on screen and are skipped.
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

  // The beat says what it has done; the rows waiting on it fill. Folded into
  // state during render rather than in an effect, because it is a pure function
  // of the milestones plus what has already been earned — and because the row
  // should fill on THIS render, not one frame later.
  const filled = merge(
    earned.filled,
    panel.rows.filter((r) => r.after && reached.includes(r.after)).map((r) => r.id),
  );
  const tagged = merge(
    earned.tagged,
    panel.rows.filter((r) => r.tagAfter && reached.includes(r.tagAfter)).map((r) => r.id),
  );
  if (filled !== earned.filled || tagged !== earned.tagged) setEarned({ filled, tagged });

  const rows: PanelRow[] = panel.rows.map((r) => {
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
      // The ring drops once the row it points at has arrived — "look here" is
      // noise after the thing has landed.
      point={arrival.pointing ? panel.point : undefined}
    />
  );
}
