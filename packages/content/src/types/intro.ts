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
  /** The learner's turn: once the line is said, the intro waits for them to press this element themselves. */
  await?: { tap: string };
}
