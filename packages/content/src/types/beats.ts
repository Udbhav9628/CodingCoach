export interface SyntaxStep {
  code: string;
  label: string;
  explanation: string;
  // Lights the matching part of the side memory-box, when the blueprint shows one.
  boxHighlight?: 'name' | 'value';
}

// One receipt shared across a run of beats: `TheoryFlow` keeps it in its own column, so each
// beat re-declares the rows it inherited.
export interface BeatPanelRow {
  id: string;
  label: string;
  value?: string; // omitted → a dashed blank
  working?: string;
  dividerAbove?: boolean;
  // Source rows: a copy of each flies in while the sources stay full, because reading a
  // value never takes it away.
  from?: string[];
  // The milestone that fills this row; until then it shows its blank. Omit → filled on reveal.
  after?: string;
  // Gated on `tagAfter` so a chip that answers a question can't land before it is asked.
  tag?: string;
  tagAfter?: string;
}
export interface BeatPanel {
  title?: string;
  icon?: string;
  rows: BeatPanelRow[];
  // Rows already on screen from an earlier beat are skipped, so only new ones animate in.
  reveal?: string[][];
  point?: string;
}

export interface PredictBeat {
  kind: 'predict';
  prompt: string;
  panel?: BeatPanel;
  // A plain reading of a freshly introduced symbol, so the question isn't a blind guess.
  gloss?: string;
  code?: string;
  // Use instead of `code` when the expression needs its surrounding definitions: the whole
  // program is shown and only `focus` is highlighted.
  contextCode?: string;
  focus?: string;
  focusExplain?: string;
  outputValue?: string; // defaults to the correct option's label
  // False when the options aren't program output, so no answer appears in the Output panel.
  showOutput?: boolean;
  options: {
    label: string;
    correct?: boolean; // exactly one
    feedback: string;
  }[];
  concept?: string;
  mirror?: BeatMirror;
  trail?: StepTrailRow[];
  continueLabel?: string;
}

interface StepTrailRow {
  code: string;
  result: string;
}

export interface BlueprintBeat {
  kind: 'blueprint';
  intro?: string;
  steps: SyntaxStep[];
  concept?: string;
  boxAid?: { name: string; value: string };
}

export interface MemoryBoxBeat {
  kind: 'memory-box';
  concept?: string;
  box: { name: string; value: string };
  panels: string[]; // templates with a {{name}} placeholder
  // Omitted lines fall back to the component's defaults.
  coach?: {
    label?: string;
    value?: string;
    predict?: string;
    predictRight?: string;
    predictWrong?: string;
    edit?: string;
    editDone?: string;
  };
}

// Order beats by the concept: when the learner reasons from what they already know, predict
// first; when the symbol is brand new, ground it first and never open with a predict on it.

export interface ArenaBeat {
  kind: 'arena';
  concept?: string;
  prompt: string;
  actionLabel: string;
  taps: number;
  changing: { label: string; icon?: string; start: number; step: number };
  fixed: { label: string; icon?: string; value: string };
  question: string;
  feedback: string;
}

export interface LockBeat {
  kind: 'lock';
  concept?: string;
  prompt: string;
  code: string;
  varName: string;
  value: string;
  attemptValue: string;
  actionLabel: string;
  error: string;
  payoff: string;
  freeLabel: string;
  freeSequence: string;
}

export interface LockPickBeat {
  kind: 'lock-pick';
  concept?: string;
  prompt: string;
  boxes: { label: string; lockable: boolean }[]; // exactly one lockable
  wrongFeedback: string;
  success: string;
  // Tapping a box also counts as a pick, for touch screens where dragging is fiddly.
  allowTap?: boolean;
}

export interface EditLockBeat {
  kind: 'edit-lock';
  concept?: string;
  prompt: string;
  before: string;
  after: string; // what the learner must type
  codeAfter: string;
  lockedLabel: string;
  ahaLine: string;
  cta: string;
  recap: {
    constLine: string;
    letLine: string;
    tie: string;
  };
}

interface QueueItem {
  label: string;
  output: string;
}
export interface QueueBeat {
  kind: 'queue';
  concept?: string;
  coach: string;
  items: QueueItem[];
  payoff: string;
}

export interface EvalBeat {
  kind: 'eval';
  concept?: string;
  coach: string;
  expression: string;
  result: string;
  payoff: string;
}

export interface CauseBeat {
  kind: 'cause';
  concept?: string;
  // Only on the first cause beat a new learner sees; every other one goes straight to `waiting`.
  intro?: string[];
  waiting: string;
  button: string;
  effect: string;
  payoff: string;
  reveal?: {
    code: string;
    output: string;
    caption?: string;
  };
}

export interface QuotesRevealBeat {
  kind: 'quotes-reveal';
  concept?: string;
  word?: string; // default 'Hello'
  glowCoach: string;
  runCoach: string;
  errorCoach: string;
  restoreCoach: string;
}

export interface ValueTapField {
  label: string;
  value: string;
  morphTo?: string;
  dot?: boolean;
  reading: string;
  detail?: string;
  tag: string; // the formal name: on the chip, never in the copy
  tone: 'sky' | 'amber' | 'emerald' | 'violet' | 'rose';
}
export interface ValueTapBeat {
  kind: 'value-tap';
  concept?: string;
  intro: string;
  card: { icon?: string; title: string };
  fields: ValueTapField[];
  codeReveal?: string;
  finale: string;
  cta?: string;
}

interface CollideCase {
  left: string;
  op: string;
  right: string;
  result: string;
  tone: 'amber' | 'sky'; // number amber, text sky
  reaction?: string;
}
export interface CollideBeat {
  kind: 'collide';
  concept?: string;
  coach: string;
  cases: CollideCase[];
  payoff: string;
}

// The exercise's real app, read-only beside a beat. Needs `appProject`. `when` is a milestone the
// beat emits: every beat emits "start"; `machine` emits "lane-1"…"lane-N" then "done"; `reduce`
// emits "step-1"…"step-N" then "done". Entries apply in order on a freshly loaded app, so going
// back lands in the right state.
export interface BeatMirror {
  at: {
    when: string;
    set?: { selector: string; text?: string; hidden?: boolean }[];
    point?: string;
    flash?: string[];
    // Matched by content, not line number: `line` identifies the line, `expr` is the part to box.
    code?: { line: string; expr?: string };
  }[];
}

export interface MachineLane {
  left: string;
  op: string;
  right: string;
  machine: { icon: string; label: string };
  result: string;
  tone: 'amber' | 'sky';
  // For a lane that mixes kinds (`"₹" + 640`): the rule is about what each side is.
  leftTone?: 'amber' | 'sky';
  rightTone?: 'amber' | 'sky';
  leftName?: string;
  rightName?: string;
  // The learner picks the machine. Only on a lane after one that was demonstrated.
  decide?: boolean;
  note?: string;
  wrong?: string;
}
export interface MachineBeat {
  kind: 'machine';
  concept?: string;
  coach: string;
  actionLabel?: string;
  lanes: MachineLane[];
  // One lane at a time, advanced by the learner. Needed beside a mirrored app, where lanes
  // running together land on the same frame as the app rows they explain. Each lane emits
  // `line-N` when presented and `lane-N` once its result holds.
  stepped?: boolean;
  ask?: string;
  nextLabel?: string;
  payoff: string;
  mirror?: BeatMirror;
}

export interface MismatchDemo {
  label: string;
  left: string;
  right: string;
  result: string;
  caption: string;
}
export interface MismatchBeat {
  kind: 'mismatch';
  concept?: string;
  coach: string;
  card: { icon?: string; title: string };
  wrong: MismatchDemo;
  right: MismatchDemo;
  payoff: string;
}

// Two values, an operator, and a new box with the result while the sources stay full.
export interface OperateBeat {
  kind: 'operate';
  concept?: string;
  coach: string;
  left: { label?: string; value: string };
  op: string;
  right: { label?: string; value: string };
  result: { label?: string; value: string };
  // Draws the receipt instead of the boxes. The boxes would stamp "unchanged" on the sources and
  // give away the predict that follows. The beat emits `result` for rows with `after: 'result'`.
  panel?: BeatPanel;
  actionLabel?: string;
  code?: string;
  swap?: {
    intro?: string;
    name?: string; // default "answer"
    left: string;
    right: string;
    ops: { op: string; result: string; means?: string }[];
  };
  payoff: string;
}

// The learner works a multi-operator line one pair at a time, left to right.
export interface ReduceValue {
  text: string; // as written, quotes included
  kind: 'number' | 'text' | 'boolean';
  // A real variable name makes the line open as written and flip to its value; anything else
  // is just a label.
  name?: string;
}
export interface ReduceBeat {
  kind: 'reduce';
  concept?: string;
  coach: string;
  values: ReduceValue[];
  source?: string;
  ops: string[]; // values.length - 1
  // Omit `question`/`choices` once the rule is taught: each pair then collapses on a button press.
  question?: string;
  choices?: { id: string; label: string; icon?: string; does?: string }[];
  stepLabel?: string;
  steps: {
    answer?: string;
    result: ReduceValue; // must match real evaluation
    wrong?: string;
    preview?: Record<string, string>; // what each choice would produce for this pair
  }[];
  predict?: { prompt: string; options: { label: string; correct?: boolean; feedback: string }[] };
  pickFirst?: { prompt: string; right: string; wrong: string };
  recap?: boolean;
  code?: string;
  compare?: {
    expected: { code: string; result: string; label?: string };
    actual: { code: string; result: string; marked?: string; label?: string };
  };
  payoff: string;
  mirror?: BeatMirror;
}

export type ComparisonOp = '>=' | '>' | '<' | '<=' | '===' | '!==';

// A comparison as a ride-height sign, drawn by `HeightCheck`.
export interface AskBeat {
  kind: 'ask';
  concept?: string;
  coach: string;
  name: string;
  resultName: string;
  initial: number;
  min: number;
  max: number;
  step?: number;
  limit: number;
  op: ComparisonOp;
  valueLabel?: string;
  unpack?: boolean; // one-line beats only
  // With `and` or `or`, the payoff waits until each side has been seen deciding on its own.
  and?: { op: ComparisonOp; limit: number };
  or?: { name: string; initial: boolean; on: string; off: string };
  sign?: string;
  ruler?: { from: number; to: number; tick: number };
  payoff: string;
  ops?: {
    intro: string;
    note?: string;
    list: ComparisonOp[];
  };
}

// The finished product, before the learner builds it. Needs the task's `demoApp`: the
// exercise starts empty, so it has nothing to show.
export interface DemoBeat {
  kind: 'demo';
  concept?: string;
  headline?: string;
  steps: {
    say: string;
    point?: string;
    button?: string;
  }[];
}

export type Beat =
  | QueueBeat
  | EvalBeat
  | CauseBeat
  | PredictBeat
  | BlueprintBeat
  | MemoryBoxBeat
  | ArenaBeat
  | LockBeat
  | LockPickBeat
  | EditLockBeat
  | QuotesRevealBeat
  | ValueTapBeat
  | CollideBeat
  | MachineBeat
  | MismatchBeat
  | OperateBeat
  | ReduceBeat
  | DemoBeat
  | AskBeat;
