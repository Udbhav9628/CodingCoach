import type { CSSProperties } from 'react';
import { CoachMark } from './CoachMark';
import { GEO, type ChecksFrame, type Step, type StepperFrame } from './heroScript';

const STEPS: { id: Step; label: string }[] = [
  { id: 'learn', label: 'Learn' },
  { id: 'build', label: 'Build' },
  { id: 'check', label: 'Check' },
];
const ORDER: Record<Step, number> = { learn: 0, build: 1, check: 2 };

function Tick({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={`size-2.5 ${className}`} aria-hidden>
      <path
        d="M2.5 6.2l2.3 2.3 4.7-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Where the student is in this lesson: Learn → Build → Check, as the product's loop. */
export function Stepper({
  stepper,
  compact = false,
}: {
  stepper: StepperFrame;
  compact?: boolean;
}) {
  const current = ORDER[stepper.step];
  return (
    <div className="flex items-center gap-1.5 text-[12px]">
      <span className="mr-1 text-text-low">
        {stepper.lesson}
        {compact ? '' : ' lesson'}
      </span>
      {STEPS.map((s, i) => {
        const past = i < current || (s.id === 'check' && stepper.passed);
        const now = i === current && !past;
        const passed = s.id === 'check' && stepper.passed;
        return (
          <span key={s.id} className="flex items-center gap-1.5">
            {i > 0 && <span className="h-px w-3 bg-border" aria-hidden />}
            <span
              className={`flex h-6 items-center gap-1.5 rounded-full px-2 transition-colors duration-300 ${
                passed
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : now
                    ? 'bg-white/10 text-text-high'
                    : past
                      ? 'text-text-low'
                      : 'text-text-low/50'
              }`}
            >
              <span
                className={`grid size-3.5 place-items-center rounded-full text-[9px] ${
                  passed
                    ? 'bg-emerald-500 text-white'
                    : past
                      ? 'bg-white/15 text-text-high'
                      : now
                        ? 'border border-text-high/70'
                        : 'border border-border'
                }`}
              >
                {past || passed ? <Tick /> : null}
              </span>
              {s.label}
              {s.id === 'build' && stepper.helping && (
                <span className="flex items-center gap-1 rounded-full bg-indigo-500/20 py-px pl-0.5 pr-1.5 text-[10.5px] text-indigo-200">
                  <CoachMark size={12} />
                  {compact ? 'Coach' : 'Coach helping'}
                </span>
              )}
            </span>
          </span>
        );
      })}
    </div>
  );
}

/** The coach teaching: one spoken line at a time, as subtitles on a video lesson. */
export function Subtitle({ text, style }: { text: string; style?: CSSProperties }) {
  return (
    <div
      className="pointer-events-none absolute flex justify-center px-6"
      style={style ?? { left: GEO.explorerW, right: GEO.previewW, bottom: GEO.panelH + 12 }}
    >
      <p className="flex max-w-[460px] animate-[caption-in_250ms_ease-out] items-start gap-2 rounded-md bg-black/80 px-3 py-1.5 text-[13px] leading-[19px] text-white motion-reduce:animate-none">
        <span className="mt-0.5">
          <CoachMark size={14} />
        </span>
        {text}
      </p>
    </div>
  );
}

function CheckRow({ label, state }: { label: string; state: 'todo' | 'done' }) {
  return (
    <li
      className={`flex items-center gap-2 ${state === 'done' ? 'text-text-high' : 'text-text-low'}`}
    >
      <span
        className={`grid size-3.5 shrink-0 place-items-center rounded-full ${
          state === 'done' ? 'bg-emerald-500 text-white' : 'border border-border'
        }`}
      >
        {state === 'done' && <Tick />}
      </span>
      {label}
    </li>
  );
}

const CARD =
  'absolute z-10 animate-[caption-in_200ms_ease-out] rounded-lg border border-white/10 bg-surface-raised p-3 motion-reduce:animate-none';

/** The Build step's brief: the outcome to reach and the checks it will be graded on. */
export function TaskCard({ text, checks }: { text: string; checks: string[] }) {
  return (
    <div
      className={CARD}
      style={{ right: GEO.previewW + 12, top: GEO.topBarH + GEO.tabsH + 8, width: 260 }}
    >
      <div className="text-[11px] font-semibold uppercase tracking-widest text-text-low">
        Your turn
      </div>
      <p className="mt-1 text-[12.5px] leading-[18px] text-text-high">{text}</p>
      <ul className="mt-2 space-y-1 text-[11.5px]">
        {checks.map((c) => (
          <CheckRow key={c} label={c} state="todo" />
        ))}
      </ul>
    </div>
  );
}

/** Run checks: each one turns green as it passes. */
export function ChecksPanel({ checks }: { checks: ChecksFrame }) {
  const all = checks.done === checks.checks.length;
  return (
    <div className={CARD} style={{ right: 12 + GEO.deployW + 8, top: GEO.topBarH + 6, width: 250 }}>
      <div className={`text-[12px] font-medium ${all ? 'text-emerald-300' : 'text-text-high'}`}>
        {all ? 'All checks passed' : 'Running checks'}
      </div>
      <ul className="mt-2 space-y-1.5 text-[12px]">
        {checks.checks.map((c, i) => (
          <CheckRow key={c} label={c} state={i < checks.done ? 'done' : 'todo'} />
        ))}
      </ul>
    </div>
  );
}
