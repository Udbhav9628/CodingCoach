import type { ReactNode } from 'react';
import type { TourRegion, TourScene, TourTarget } from '@coding-coach/content';

export interface TourView {
  /** `build`: the lesson's own tour, the coach building the page. `help`: a short answer the learner asked for.
   *  `brief`: the lesson's task, said again when the learner taps Task. `courseIntro`: the coach showing the
   *  finished app before lesson 1, in the preview. */
  kind: 'build' | 'help' | 'brief' | 'courseIntro';
  /** False until they press play: browsers only allow sound after a click. */
  started: boolean;
  onStart: () => void;
  minutes: number;
  /** What the strip offers before Play. Defaults to watching the coach build the page. */
  startLine?: string;
  say: string;
  /** A reply's thought so far, said just before `say` and kept in the caption ahead of it. */
  said?: string;
  /** The same while one caption is up: the beats of one thought share it, so it doesn't fade in again
   *  as the pointer moves. Absent, the caption changes with `say`. */
  captionId?: string;
  /** How many of the step's cue words have been said, for an animation that moves on with them. */
  cue?: number;
  at?: TourTarget;
  /** More things lit at the same time as `at`, each ringed on its own. */
  also?: TourTarget[];
  /** The coach dragging a box's corner on the page, while its cue is said. `id` is new for each time it's said. */
  drag?: { app: string; by: number; id: string };
  typing: boolean;
  /** `none`: nothing is being pointed at, so nothing dims (a reply with no target). */
  focus: TourRegion | 'none';
  paused: boolean;
  /** Waiting for the coach's voice or its next step to arrive, the way a video waits on a slow connection. */
  loading?: boolean;
  /** Said under the caption when something went wrong with this step, such as its voice not coming through. */
  notice?: string;
  index: number;
  total: number;
  isLast: boolean;
  /** The last step has been said: what's left on screen is theirs to act on. */
  over: boolean;
  chapters: { label: string; index: number }[];
  /** The step's cue words, each with where it falls in the spoken line (0 to 1): the points a one-step
   *  walkthrough's timeline breaks at. */
  marks: { label: string; at: number }[];
  yourTurn: boolean;
  /** The step's question, while it waits for an answer: the options, the ones already found wrong, and the
   *  pick. */
  choices?: { options: string[]; wrong: number[]; onPick: (i: number) => void };
  openFile?: string;
  /** The preview across the workspace, hiding the editor. */
  wide?: boolean;
  /** The coach is making a file through the explorer's new-file box: its name as typed so far. */
  creating?: string;
  /** The page waits: the coach is halfway through putting a tag pair on, and half a pair would show a page
   *  the step is not about. */
  holdPage?: boolean;
  /** Played over the preview. `run` is the step's run, null while it holds still (paused, or not started). */
  scene?: { id: TourScene; run: string | null };
  /** Shown in the browser pane in place of the learner's page. */
  previewFiles?: { name: string; language: 'html' | 'css' | 'javascript'; content: string }[];
  /** The goal page, labelled Goal: beside theirs when `wide`, beside the editor when not. */
  compareFiles?: { name: string; language: 'html' | 'css' | 'javascript'; content: string }[];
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
