'use client';

import { useState } from 'react';
import type { DemoBeat as DemoBeatData, TopicTask } from '@coding-coach/content';
import { DemoNarrator } from '@coding-coach/coach-core';
import { ReferenceApp } from '../parts/ReferenceApp';

type Spec = NonNullable<TopicTask['demoApp']>;

interface Props {
  beat: DemoBeatData;
  spec: Spec;
  onDone: () => void;
}

export function DemoBeat({ beat, spec, onDone }: Props) {
  const [point, setPoint] = useState<string | undefined>();

  return (
    <div className="w-full max-w-5xl flex flex-col md:flex-row items-start gap-8">
      <div className="flex-1 min-w-0 w-full md:pt-6">
        {beat.headline && (
          <p className="mb-5 text-[12px] font-bold uppercase tracking-widest text-primary/50">
            {beat.headline}
          </p>
        )}
        <DemoNarrator steps={beat.steps} onPoint={setPoint} onDone={onDone} />
      </div>

      <div className="w-full md:w-[400px] shrink-0">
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
          <ReferenceApp spec={spec} point={point} />
        </div>
      </div>
    </div>
  );
}
