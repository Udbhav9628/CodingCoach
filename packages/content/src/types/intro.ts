import type { TourStep } from './tour';

/** The screens of the mock QuizMe app the intro walks through: the maker's (home to published), then the player's. */
export type IntroView = 'home' | 'create' | 'review' | 'published' | 'play' | 'question' | 'result';

/** One thing the instructor does in the app while talking: a cursor glides to the element and acts on it. */
export type IntroAction =
  | { do: 'hover'; on: string }
  | { do: 'click'; on: string }
  | { do: 'type'; into: string; text: string }
  | { do: 'wait'; ms: number };

/** Something in the app the coach can name when it acts on its own (answering a question), so the model picks
 *  from a list instead of writing CSS selectors. */
export interface IntroTarget {
  selector: string;
  /** The screen it is on; null when it is on every screen (the top bar). */
  view: IntroView | null;
  /** What it is, in the words the model reads. */
  what: string;
  /** It can be pressed or typed into, so a finger may point at it. */
  tappable: boolean;
  /** Its text isn't sent with a question: it repeats the app's own data (the questions, the leaderboard) or
   *  other targets. It can still be pointed at. */
  skipRead?: true;
}

/** An animation the coach plays while it talks (drawn with Remotion). It moves on at its step's cue words. */
export type IntroScene = 'promise' | 'fourParts' | 'partsInApp' | 'knowsYou' | 'start';

/** A moment in a line, timed to when `word` is said: the step's animation moves on to its next part, and the
 *  instructor may act in the app or ring something else. */
export interface IntroCue {
  word: string;
  actions?: IntroAction[];
  point?: string;
}

/** One spoken beat of the course intro. `view` is the screen it starts on, with the app reset to its sample data, so any step can be jumped to without replaying the ones before it. */
export interface IntroStep {
  id: string;
  chapter: string;
  /** What the instructor says: spoken aloud and shown as the caption. */
  voice: string;
  view: IntroView;
  /** A selector inside the app, ringed while the line plays. */
  point?: string;
  /** What the instructor does in the app, in order, from the start of the line. */
  actions?: IntroAction[];
  /** Carry on from the screen as the last step left it, instead of resetting to the sample data. For a
   *  step that follows on from something the learner just did. */
  keep?: boolean;
  /** Drawn over the app (or instead of it), moving on at `cues`. */
  scene?: IntroScene;
  /** The app at a phone's width in a phone, the way a friend who opened the link sees it. */
  phone?: boolean;
  cues?: IntroCue[];
  /** The learner's turn: once the line is said, the intro waits for them to press this element themselves.
   *  `nudge` is said once if they haven't after a while. */
  await?: { tap: string; nudge?: string };
}

/** A file of the scratch project the intro shows on the lesson screen. */
export interface IntroFile {
  name: string;
  language: 'html' | 'css' | 'javascript';
  content: string;
}

/** A step of the course intro on the lesson screen itself. It plays like a lesson's tour (typing, pointing,
 *  waiting for an edit), on a scratch copy of QuizMe's code that is gone once lesson 1 starts. */
export type IntroLessonStep = TourStep & {
  /** The scratch project in the editor from this step on. */
  files?: IntroFile[];
  /** What covers the preview: the finished app on one screen, or an animation. */
  cover?: { view: IntroView } | { scene: IntroScene };
  /** The preview across the workspace, as in the first part of the intro. */
  wide?: boolean;
};
