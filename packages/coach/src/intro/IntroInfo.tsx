'use client';

import { Button, NavArrow } from '@coding-coach/ui';
import { formatClock } from './timing';

interface Props {
  title: string;
  description: string;
  chapters: { label: string; startMs: number; endMs: number; first: number }[];
  activeChapter: string;
  nowMs: number;
  onSeek: (index: number) => void;
  nextTitle: string;
  nextBlurb: string;
  onStartLesson: () => void;
}

/** A still from the next lesson: the code on one side, the page it makes on the other. */
function LessonThumbnail() {
  return (
    <div className="relative grid aspect-video grid-cols-2 overflow-hidden rounded-lg border border-border">
      <div className="bg-code-bg p-3 font-mono text-[10px] leading-relaxed">
        <p>
          <span className="text-code-keyword">&lt;p&gt;</span>
          <span className="text-text-high">MERCER STUDIO</span>
          <span className="text-code-keyword">&lt;/p&gt;</span>
        </p>
        <p>
          <span className="text-code-keyword">&lt;h1&gt;</span>
          <span className="text-text-high">Invoice INV-1042</span>
          <span className="text-code-keyword">&lt;/h1&gt;</span>
        </p>
      </div>
      <div className="bg-white p-3 text-black">
        <p className="text-[9px] tracking-wide">MERCER STUDIO</p>
        <p className="text-[15px] font-bold leading-tight">Invoice INV-1042</p>
      </div>
      <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-medium text-white">
        Lesson 1
      </span>
    </div>
  );
}

/** What sits under a video: its title and description, a chapter list you can jump around, and what comes next. */
export function IntroInfo({
  title,
  description,
  chapters,
  activeChapter,
  nowMs,
  onSeek,
  nextTitle,
  nextBlurb,
  onStartLesson,
}: Props) {
  return (
    <div className="grid gap-6 pb-10 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-[22px] font-semibold leading-snug text-white">{title}</h1>
          <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-text-low">{description}</p>
        </div>
        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border">
          {chapters.map((chapter) => {
            const active = chapter.label === activeChapter;
            const progress = Math.min(
              1,
              Math.max(0, (nowMs - chapter.startMs) / (chapter.endMs - chapter.startMs)),
            );
            return (
              <li key={chapter.label} className="relative">
                <button
                  type="button"
                  onClick={() => onSeek(chapter.first)}
                  className={`flex w-full items-center gap-3 border-l-[3px] px-4 py-2.5 text-left text-sm hover:bg-surface-raised ${
                    active ? 'border-primary bg-primary/10' : 'border-transparent'
                  }`}
                >
                  <span className="w-10 tabular-nums text-primary">
                    {formatClock(chapter.startMs)}
                  </span>
                  <span className={active ? 'font-semibold text-white' : 'text-text-low'}>
                    {chapter.label}
                  </span>
                </button>
                {active && (
                  <span
                    className="absolute bottom-0 left-0 h-0.5 bg-primary"
                    style={{ width: `${progress * 100}%` }}
                  />
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex flex-col gap-3 self-start rounded-xl border border-border bg-surface p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-text-low">Up next</p>
        <LessonThumbnail />
        <p className="text-base font-semibold text-white">{nextTitle}</p>
        <p className="text-sm leading-relaxed text-text-low">{nextBlurb}</p>
        <Button variant="primary" size="cta" onClick={onStartLesson}>
          Start lesson 1
          <NavArrow />
        </Button>
      </div>
    </div>
  );
}
