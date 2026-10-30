'use client';

import { useCallback, useState } from 'react';
import type { DemoBeat as DemoBeatData, TopicTask } from '@coding-coach/content';
import { CoachIntro } from '@coding-coach/coach-core';
import { ReferenceApp } from '../parts/ReferenceApp';

// The finished page, separate from the exercise, which starts with nothing to show.

type Spec = NonNullable<TopicTask['demoApp']>;

interface Props {
  beat: DemoBeatData;
  spec: Spec;
  onDone: () => void;
}

export function DemoBeat({ beat, spec, onDone }: Props) {
  const [orderIndex, setOrderIndex] = useState(0);
  const [point, setPoint] = useState<{ selector?: string; finger: boolean }>({ finger: false });
  const orders = spec.tryOrders;

  const handleHighlight = useCallback((selector: string | undefined, finger: boolean) => {
    setPoint({ selector, finger });
  }, []);
  const noop = useCallback(() => {}, []);

  return (
    <div className="w-full max-w-5xl flex flex-col md:flex-row items-start gap-8">
      <div className="flex-1 min-w-0 w-full md:pt-6">
        {beat.headline && (
          <p className="mb-5 text-[12px] font-bold uppercase tracking-widest text-primary/50">
            {beat.headline}
          </p>
        )}
        <CoachIntro
          demo={{ steps: beat.steps }}
          tapCount={0}
          onHighlight={handleHighlight}
          onSpotlight={noop}
          onDone={onDone}
        />
      </div>

      <div className="w-full md:w-[400px] shrink-0 flex flex-col gap-3">
        <div className="rounded-2xl border border-border overflow-hidden bg-surface-sunken">
          <div className="px-4 h-10 flex items-center justify-between border-b border-border bg-surface/40">
            <span className="text-[11px] font-bold uppercase tracking-widest text-text-low">
              The finished thing
            </span>
            <span className="flex items-center gap-1.5 text-[11px] text-text-low">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              live
            </span>
          </div>
          <ReferenceApp spec={spec} orderIndex={orderIndex} point={point} />
        </div>
        {orders && (
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-widest text-text-low">
              Try another order
            </span>
            <div className="flex flex-wrap gap-1.5">
              {orders.list.map((o, i) => (
                <button
                  key={o.label}
                  onClick={() => setOrderIndex(i)}
                  className={`px-3 py-1.5 rounded-lg border text-[12.5px] transition-colors ${
                    i === orderIndex
                      ? 'border-primary/50 bg-primary/15 text-text-high'
                      : 'border-border bg-white/[0.03] text-text-low hover:text-text-high'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
