import type { ReactNode } from 'react';
import type { TourRegion, TourTarget } from '@coding-coach/content';

export interface TourView {
  /** `intro`: the cold open. `help`: a short answer the learner asked for.
   *  `bridge`: the coach adding the next goal's page. */
  kind: 'intro' | 'help' | 'bridge';
  /** False until they press play: browsers only allow sound after a click. */
  started: boolean;
  onStart: () => void;
  /** Rough length of the whole run, for the play screen. */
  minutes: number;
  say: string;
  at?: TourTarget;
  /** While code is being typed the pointer follows the editor's cursor. */
  typing: boolean;
  /** The area being talked about; everything else dims slightly. */
  /** `none`: nothing is being pointed at, so nothing dims (a reply with no target). */
  focus: TourRegion | 'none';
  paused: boolean;
  index: number;
  total: number;
  isLast: boolean;
  chapters: { label: string; index: number }[];
  /** The tour is waiting for the learner to do something. */
  yourTurn: boolean;
  /** Switch the editor to this file. */
  openFile?: string;
  /** The learner may type in the editor right now. */
  editable: boolean;
  muted: boolean;
  rate: number;
  onPause: () => void;
  onHardPause: () => void;
  onReplay: () => void;
  onBack: () => void;
  onChapter: (index: number) => void;
  onMute: () => void;
  onRate: () => void;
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
