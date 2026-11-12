import type { CSSProperties } from 'react';
import { CoachMark } from './CoachMark';
import {
  GEO,
  lineTop,
  type ChipState,
  type CoachChip as Chip,
  type CoachComment,
  type Point,
  type Who,
} from './heroScript';

export function placeAt(p: Point): CSSProperties {
  return { left: p.fromRight ? `calc(100% - ${p.x}px)` : p.x, top: p.y };
}

const GLIDE = 'transition-[left,top] ease-in-out motion-reduce:transition-none';
const CARD =
  'rounded-lg border border-white/10 bg-surface-raised p-3 text-text-high animate-[caption-in_250ms_ease-out] motion-reduce:animate-none';

/** Whose caret or pointer this is, as in a shared editor: "You" in gray, "Coach" in indigo. */
export function Flag({ who, className = '' }: { who: Who; className?: string }) {
  return (
    <span
      className={`pointer-events-none whitespace-nowrap rounded-[4px] px-1.5 py-px font-site text-[10px] font-medium leading-[15px] text-white ${
        who === 'coach' ? 'bg-indigo-500' : 'bg-zinc-600'
      } ${className}`}
    >
      {who === 'coach' ? 'Coach' : 'You'}
    </span>
  );
}

/** The student's own mouse: a plain arrow flagged "You". */
export function StudentMouse({ at }: { at: Point & { down: boolean } }) {
  return (
    <div className={`absolute z-20 duration-[450ms] ${GLIDE}`} style={placeAt(at)}>
      {at.down && (
        <span className="absolute -left-3 -top-3 size-6 animate-ping rounded-full bg-white/40" />
      )}
      <svg width="18" height="18" viewBox="0 0 24 24" className="relative" aria-hidden>
        <path
          d="M4 2l14 11.5-6.2.8 3.6 7.2-2.6 1.3-3.6-7.2L4 20z"
          fill="#111"
          stroke="white"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <Flag who="you" className="absolute left-4 top-4" />
    </div>
  );
}

/** The coach's pointer in the workspace: an indigo arrow flagged "Coach". */
export function CoachCursor({ at }: { at: Point }) {
  return (
    <div className={`absolute z-20 duration-[650ms] ${GLIDE}`} style={placeAt(at)}>
      <svg width="20" height="20" viewBox="0 0 24 24" className="relative" aria-hidden>
        <path
          d="M3 2l7 19 2.6-7.4L20 11z"
          fill="var(--color-site-coach)"
          stroke="white"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <Flag who="coach" className="absolute left-4 top-4" />
    </div>
  );
}

function SoundWave() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 shrink-0 text-site-coach" aria-hidden>
      <path
        d="M2 6.5v3M5 4.5v7M8 2.5v11M11 4.5v7M14 6.5v3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CardHeader({ tag }: { tag?: string }) {
  return (
    <div className="flex items-center gap-2 text-[12px]">
      <CoachMark size={18} />
      <span className="font-medium text-text-high">Coach</span>
      {tag && (
        <span className="rounded bg-white/[0.07] px-1.5 py-px text-[10.5px] text-text-low">
          {tag}
        </span>
      )}
      <span className="ml-auto">
        <SoundWave />
      </span>
    </div>
  );
}

// Cards the coach sends from its chip hang just below it.
const UNDER_CHIP: CSSProperties = { left: GEO.chipX, top: GEO.topBarH + 6, width: GEO.cardW };

function anchorStyle(at: CoachComment['at']): CSSProperties {
  if (at.kind === 'line') {
    // Low enough to clear the coach's pointer and its flag, just under the line it points at.
    return {
      left: GEO.explorerW + GEO.gutterW + 24,
      top: lineTop(at.line) + GEO.lineH + 30,
      width: GEO.cardW,
    };
  }
  if (at.kind === 'panel') {
    return { left: GEO.explorerW + 16, bottom: GEO.panelH + 6, width: GEO.cardW };
  }
  return UNDER_CHIP;
}

/** What the coach says: a review comment pinned to what it's about, never the answer. */
export function CommentCard({ comment, style }: { comment: CoachComment; style?: CSSProperties }) {
  return (
    <div className={`absolute z-10 ${CARD}`} style={style ?? anchorStyle(comment.at)}>
      <CardHeader tag={comment.tag} />
      <p className="mt-1.5 text-[12.5px] leading-[18px]">{comment.text}</p>
    </div>
  );
}

/** A mistake coming back days later as a two-second question. */
export function ReviewCard({
  answered,
  question,
  style,
}: {
  answered: boolean;
  question: string;
  style?: CSSProperties;
}) {
  const option =
    'h-[30px] w-14 rounded-md border font-site-mono text-[12px] leading-[28px] text-center';
  return (
    <div className={`absolute z-10 ${CARD}`} style={style ?? UNDER_CHIP}>
      <CardHeader tag="Review" />
      <p className="mt-1.5 text-[12.5px] leading-[18px]">{question}</p>
      <div className="mt-2.5 flex items-center gap-2">
        <span className={`${option} border-border text-text-low`}>8</span>
        <span
          className={`${option} ${
            answered
              ? 'border-emerald-400/60 bg-emerald-400/10 text-emerald-300'
              : 'border-border text-text-high'
          }`}
        >
          &quot;53&quot;
        </span>
        {answered && (
          <span className="text-[12px] text-emerald-300">Right. Text plus a number joins.</span>
        )}
      </div>
    </div>
  );
}

const CHIP_STYLE: Record<ChipState, string> = {
  watching: 'border-border text-text-low',
  reading: 'border-indigo-400/50 bg-indigo-500/15 text-text-high',
  working: 'border-indigo-400/50 bg-indigo-500/15 text-text-high',
  talking: 'border-indigo-400/50 bg-indigo-500/15 text-text-high',
  yourTurn: 'border-white/20 bg-white/[0.06] text-text-high',
};

function ReadingDots() {
  return (
    <span aria-hidden className="flex gap-0.5">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="size-1 animate-pulse rounded-full bg-indigo-300 motion-reduce:animate-none"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

/**
 * The coach's presence in the top bar. Watching: quiet, a slow dot its only motion. Reading,
 * working and talking: indigo, saying where it is. Your turn: a neutral hand-back.
 */
export function CoachChip({
  chip,
  pressed,
  style,
}: {
  chip: Chip;
  pressed: boolean;
  style?: CSSProperties;
}) {
  const quiet = chip.state === 'watching';
  return (
    <div
      className={`absolute flex h-7 items-center gap-2 rounded-full border pl-1 pr-3 text-[12px] transition-colors duration-300 ${
        CHIP_STYLE[chip.state]
      } ${pressed ? 'ring-4 ring-site-coach/30' : ''}`}
      style={style ?? { left: GEO.chipX, top: (GEO.topBarH - 28) / 2 }}
    >
      <span
        className={`transition-[opacity,filter] duration-300 ${quiet ? 'opacity-60 saturate-50' : ''}`}
      >
        <CoachMark size={20} />
      </span>
      <span className="whitespace-nowrap">{chip.label}</span>
      {chip.state === 'reading' && <ReadingDots />}
      {quiet && (
        <span
          aria-hidden
          className="size-1.5 rounded-full bg-site-coach animate-[coach-breathe_3s_ease-in-out_infinite] motion-reduce:animate-none"
        />
      )}
    </div>
  );
}
