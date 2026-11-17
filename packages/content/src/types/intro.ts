/** The screens of the mock Ledgerline app the intro walks through. */
export type IntroView = 'dashboard' | 'invoices' | 'editor' | 'invoice' | 'clients';

/** One thing the instructor does in the app while talking: a cursor glides to the element and acts on it. */
export type IntroAction =
  | { do: 'hover'; on: string }
  | { do: 'click'; on: string }
  | { do: 'type'; into: string; text: string }
  | { do: 'choose'; on: string; value: string }
  | { do: 'wait'; ms: number };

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
