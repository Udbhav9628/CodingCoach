import type { ReactNode } from 'react';
import type { TourRegion, TourTarget } from '@coding-coach/content';

export interface TourView {
  /** `build`: the lesson's own tour, the coach building the page. `help`: a short answer the learner asked for.
   *  `bridge`: the coach adding the next goal's page. `courseIntro`: the coach showing the finished app
   *  before lesson 1, in the preview. */
  kind: 'build' | 'help' | 'bridge' | 'courseIntro';
  /** False until they press play: browsers only allow sound after a click. */
  started: boolean;
  onStart: () => void;
  minutes: number;
  /** What the strip offers before Play. Defaults to watching the coach build the page. */
  startLine?: string;
  say: string;
  /** How many of the step's cue words have been said, for an animation that moves on with them. */
  cue?: number;
  at?: TourTarget;
  typing: boolean;
  /** `none`: nothing is being pointed at, so nothing dims (a reply with no target). */
  focus: TourRegion | 'none';
  paused: boolean;
  index: number;
  total: number;
  isLast: boolean;
  chapters: { label: string; index: number }[];
  yourTurn: boolean;
  openFile?: string;
  /** Shown in the browser pane in place of the learner's page. */
  previewFiles?: { name: string; language: 'html' | 'css' | 'javascript'; content: string }[];
  caption?: string;
  recap?: string[];
  editable: boolean;
  muted: boolean;
  rate: number;
  onPause: () => void;
  onHardPause: () => void;
  onBack: () => void;
  onForward: () => void;
  onChapter: (index: number) => void;
  onMute: () => void;
  onRate: (rate: number) => void;
  onSkip: () => void;
  onFinish: () => void;
  /** Replaces "Got it" on a help answer's last step: where they reply. */
  footer?: ReactNode;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
