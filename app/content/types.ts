// The universal exercise-pass payoff (see CLAUDE.md's "Success-screen design"
// section) — a coach-voiced headline + subline + teaser, never a hero-echoed
// value. We tried echoing the learner's own printed value as giant hero text
// and removed it everywhere: it only reads well for a bare printed value (a
// name), and misfires the moment the output is a composed sentence ("Welcome,
// HI!" blown up to 6xl text looks bloated, not celebratory). Don't
// reintroduce it. `subline` and `teaser` are kept as separate fields (not one
// joined string) specifically so they render as two visually distinct tiers —
// joining them read as one undifferentiated paragraph.
export interface Celebration {
  badge: string;
  headline: string;
  subline?: string;
  teaser?: string;
  cta?: string;
}

// The finished product the learner uses, then builds. Authored as `demoApp`, separate from the exercise, because the exercise starts empty and has nothing to show. A requirement they have used is different from one they have read.

/** One scripted change to the learner's page: text, or whether it is hidden. */
export interface PageChange {
  selector: string;
  text?: string;
  hidden?: boolean;
}

export interface TopicTask {
  id: string;
  task: string;
  checklist: string[];
  appProject?: {
    // MAY BE EMPTY, with `editable: 'open'`: a project the learner creates from
    // nothing, file by file, the way they would start a real one.
    files: {
      name: string;
      language: 'html' | 'css' | 'javascript';
      content: string;
      // Read-only files still open in a tab and are fully readable — the
      // learner sees the WHOLE app, the way they would in a real repo where
      // some of it isn't theirs. Lock by FILE, never by line: a one- or
      // two-line editable region is an arrow pointing straight at the bug.
      readOnly?: boolean;
    }[];
    // Runs inside a fresh copy of the app on Submit. Real DOM assertions: click the real button, read the real text. Behaviour, not structure. `detail` states the symptom and never the expected value.
    check: string;
    // `'open'` hands the project to the learner: they can add and delete files,
    // an empty project is a normal state rather than a broken app, and their
    // work survives a browser reload. `'fixed'` (the default) is a repo we
    // authored — the explorer is the file list, and that's that.
    //
    // Behaviour is the only guard, which means `check` must click something.
    editable?: 'fixed' | 'open';
    // Ceiling on an open project, so a capstone can't turn into file admin.
    maxFiles?: number;
    // Unlisted ids are described from the page itself.
    pageSpots?: Record<string, string>;
    site?: { title: string; url: string };
    // Graded against several orders: the named values in `file` are swapped for
    // each (withValues), and `check` receives the current one as `__order`. A
    // goal passes only if it passes for every order, so a typed-in answer can't.
    orders?: {
      file: string;
      list: Record<string, string | number | boolean>[];
      missing: string;
    };
    // Tapping Task plays the current goal on the learner's own page. The coach
    // points and talks; `set` is what that spot shows while they do. `showBlank`
    // is the page before any goal, so the walkthrough starts from the dashes.
    showBlank?: PageChange[];
    goals?: {
      label: string;
      detail: string;
      showMe: { order?: number; point?: string; say: string; set?: PageChange[] }[];
    }[];
    // Cold open: a short tour, then the coach creates and
    // types the page's files on screen. Files it types become read-only
    // ("written by your pair"). Plays once per learner.
    tour?: {
      steps: TourStep[];
      /** Where the editor rests once the intro closes: a line to find in `file`. */
      leaveAt?: { file: string; line: string };
    };
  };
  // See THE COACH'S DEMO note above: the finished product, for the `demo` beat
  // to hand over in theory. It is not the exercise, and it is not graded —
  // the exercise is an `appProject` the learner writes from nothing.
  demoApp?: {
    files: { name: string; language: 'html' | 'css' | 'javascript'; content: string }[];
    /** Other inputs to try: each re-runs the same page with `values` swapped
     *  into `file` (withValues), the way Submit's check will. */
    tryOrders?: {
      file: string;
      list: { label: string; values: Record<string, string | number | boolean> }[];
    };
  };
  celebration?: Celebration;
  theory?: TheorySection[];
}

export interface SyntaxStep {
  code: string;
  label: string;
  explanation: string;
  // When a side memory-box is shown in the blueprint beat, this illuminates
  // the matching section so the learner sees code ↔ box connection.
  boxHighlight?: 'name' | 'value';
}

// A beat is one screen, one idea, one interaction. Never more than about one sentence before the learner's next action, and that action needs a visible payoff.

// A question about an artifact is asked next to the artifact. An earlier version asked about the receipt with nothing on screen but three lines of JS. `point` rings the row; `reveal` brings rows in a few at a time. One panel across the arc, not one per beat: `TheoryFlow` keeps it in its own column, so each beat re-declares the rows it inherited. Three separate panels meant the learner met three receipts, and the third silently dropped the earlier lines.
interface BeatPanelRow {
  id: string;
  label: string;
  value?: string; // formatted ("₹640"); omitted → a dashed blank
  working?: string;
  trail?: string[]; // ghost values it used to hold (the overwrite story)
  negative?: boolean; // rendered with a leading −
  emphasis?: boolean; // the TO PAY line
  dividerAbove?: boolean;
  // The rows this amount was worked out FROM. When the row fills, a COPY of each
  // source value flies down into it while the sources stay full — which is the
  // operator concept itself, not decoration: the receipt can still print the
  // price per item because reading a value never took it away.
  from?: string[];
  // The beat milestone that fills this row. Until it fires the row is on screen
  // with its dashed blank, so "not worked out yet" is a state the learner sees
  // rather than a row that hasn't arrived. Omit → filled as soon as it's revealed.
  after?: string;
  // A short chip beside the value ("still ₹260"). Gated on `tagAfter` so a word
  // that answers a question can't land before the learner has been asked it.
  tag?: string;
  tagAfter?: string;
}
export interface BeatPanel {
  title?: string;
  icon?: string;
  rows: BeatPanelRow[];
  // Staggered arrival, in the order given — rows ALREADY on screen from an
  // earlier beat are skipped, so only what's new to this beat animates in.
  reveal?: string[][];
  // Row to ring once the reveal finishes — "look here", never "press here".
  point?: string;
}

export interface PredictBeat {
  kind: 'predict';
  prompt: string; // the setup — one line, spoken by the Coach
  // Optional visual shown beside the code, so the question can be asked about
  // something the learner can see rather than something they have to imagine.
  panel?: BeatPanel;
  // Optional one-line plain-language reading of the symbol in the prompt, shown
  // right under it — so the predict stays answerable even when it uses a
  // freshly-introduced symbol. A predict the learner can't read is a blind guess,
  // not productive failure.
  gloss?: string;
  code?: string; // optional snippet shown above the options (whole-block, no focus)
  // Focus-in-context: render the FULL program so the learner sees where names come
  // from, but spotlight only the part that matters. `contextCode` is the complete
  // code; `focus` is the exact substring to highlight (everything else is muted).
  // Hovering the focus reveals `focusExplain`. Use these INSTEAD of `code` when the
  // expression under study would be confusing without its surrounding definitions.
  contextCode?: string;
  focus?: string;
  focusExplain?: string; // one-line explanation shown on hover over the focus
  // The value that "runs" into the output panel on a correct answer. If omitted,
  // the correct option's `label` is used. Set explicitly when the displayed result
  // should differ from the tappable label.
  outputValue?: string;

  // Set false when the options aren't program output. Suppresses the Output panel so a non-output answer is never shown inside a "this just ran" terminal. Defaults to true.
  showOutput?: boolean;
  options: {
    label: string;
    correct?: boolean; // exactly one option should be correct
    feedback: string; // one-line reaction shown after tapping THIS option
  }[];
  concept?: string; // tag fed to the learner model — what this beat proves
  // The exercise's real app beside the question (needs `appProject`). The beat
  // emits "solved" when the right answer is tapped.
  mirror?: BeatMirror;
  // Shown once solved, above the feedback: the evaluation, one step per row —
  // `"₹" + 640 → "₹640"` — so the answer arrives as a picture of how.
  trail?: StepTrailRow[];
  continueLabel?: string; // default "Let's keep going"
}

interface StepTrailRow {
  code: string;
  result: string;
}

// Explore: the existing hover-to-reveal syntax blueprint, expressed as a beat.
export interface BlueprintBeat {
  kind: 'blueprint';
  intro?: string; // coach line above the blueprint
  steps: SyntaxStep[];
  concept?: string;
  // When present, renders a memory-box beside the code so the learner sees
  // "this token IS that box part" rather than random symbols.
  boxAid?: { name: string; value: string };
}

// MemoryBox: bridges the simulation pain to syntax by showing the mental model
// first — a labeled box with a value, connected to the panels via animated
// arrows. No syntax yet; just the concept. Syntax follows in the blueprint beat.
export interface MemoryBoxBeat {
  kind: 'memory-box';
  concept?: string;
  box: { name: string; value: string; changeTo: string };
  panels: string[]; // display templates with {{name}} placeholder
  // Optional per-step coach lines. Omitted fields fall back to the component's generic defaults, so the primitive stays reusable.
  coach?: {
    label?: string; // step 0 — naming the box
    value?: string; // step 1 — value drops in
    predict?: string; // step 2 — prediction prompt
    predictRight?: string; // step 2 — correct guess
    predictWrong?: string; // step 2 — wrong guess
    edit?: string; // step 3 — before the edit
    editDone?: string; // step 3 — after the edit
  };
}

// Beats render in array order, and that order should match the concept:
//   • Reason-from-priors (the learner already knows school math): challenge first — predict, then manipulate, then blueprint.
//   • New vocabulary (the symbol or the value is brand new): ground first — contrast, then primer, then predict. Never open with a predict on a symbol the learner can't yet read.

// Arena: the live, two-box opener. Two panels share the screen — one that moves
// (a score) and one that stays (the game's name) — under a single action button.
// Each tap launches a "+step" chip that flies into the changing box (the tiny
// dopamine that makes the learner want to click again) while the fixed box never
// flinches. After a few taps the contrast is undeniable, and the learner is asked
// which one changed. The learner SEES the difference between let and const before
// either word exists — by comparing two live things, not reading about one.
export interface ArenaBeat {
  kind: 'arena';
  concept?: string;
  prompt: string; // coach intro line, typed in
  actionLabel: string;
  taps: number;
  // The box whose value climbs on each tap.
  changing: { label: string; icon?: string; start: number; step: number };
  // The box that never moves, sitting right beside it.
  fixed: { label: string; icon?: string; value: string };
  question: string; // "Which one changed?" — answered by tapping a box label
  feedback: string; // coach reaction once the changing box is chosen
}

// Lock: the memorable moment, and the heart of "Why const?". A `const` box is
// shown; the learner triggers an update (defeat enemy → the score WANTS to become
// 10), but the new value floats up, hits a 🔒, bounces, the box shakes red, and
// `Cannot assign to const` is thrown. At rest it settles into the metaphor: a
// locked const box beside an unlocked let box that counts freely. const stops
// being a rule to memorize and becomes a promise you felt yourself break.
export interface LockBeat {
  kind: 'lock';
  concept?: string;
  prompt: string; // coach intro line
  code: string;
  varName: string;
  value: string;
  attemptValue: string;
  actionLabel: string;
  error: string;
  payoff: string; // coach line after the bounce
  // The unlocked counterpart shown side-by-side at rest — a `let` box that counts
  // freely, so the contrast (locked vs free) is visible, not just described.
  freeLabel: string;
  freeSequence: string;
}

// LockPick: prediction BY DOING. Instead of asking "which should be const?" in
// prose, the learner drags a 🔒 onto one of the boxes. Drop it on the wrong box
// and it bounces back; drop it on the right one and the lock snaps shut. The
// choice is a physical act, so the understanding sticks better than a tapped MCQ.
export interface LockPickBeat {
  kind: 'lock-pick';
  concept?: string;
  prompt: string; // "Which box should be locked?"
  boxes: { label: string; lockable: boolean }[]; // exactly one lockable
  wrongFeedback: string; // shown on a wrong drop (bounce), no hard fail
  success: string; // shown once the lock snaps onto the right box
  // When true (default), tapping a box counts as a pick too — a fallback for
  // touch devices where dragging is fiddly. Set false to force drag-only.
  allowTap?: boolean;
}

// EditLock: the ownership finale. A baby exercise rendered in the theory surface,
// but the learner doesn't fill a blank — they CHANGE something. Only the keyword
// is editable: they retype `let` as `const`, the box snaps locked, and a single
// "aha" line lands before the real editor opens. They leave having done it, not
// watched it.
export interface EditLockBeat {
  kind: 'edit-lock';
  concept?: string;
  prompt: string; // "Lock the game."
  before: string;
  after: string; // the target the learner must type
  codeAfter: string;
  lockedLabel: string;
  ahaLine: string;
  cta: string;
  // The two-box recap shown after the learner locks it — the 5-second priming
  // before code. Each line is one keyword + its plain-language meaning.
  recap: {
    constLine: string;
    letLine: string;
    tie: string;
  };
}

// Queue: the sequential-execution beat. NOT about console.log — about the
// mental model "a program is a list of instructions the computer follows one by
// one." Instruction cards sit in a stack; the learner presses Run and watches
// one card execute at a time, its output landing in the terminal. No syntax, no
// grammar — just the causality of order. The aha is: "the computer isn't smart,
// it just follows instructions in order." Every future concept (loops, if,
// async, functions) inherits this model.
interface QueueItem {
  label: string;
  output: string; // what it produces in the terminal
}
export interface QueueBeat {
  kind: 'queue';
  concept?: string;
  coach: string; // the framing line before the animation starts
  items: QueueItem[];
  payoff: string; // coach line shown once all steps complete
}

// Eval: the marquee interaction for the "expressions" concept. Shows a code
// line with an expression INSIDE console.log() — then the learner presses
// Calculate and the expression literally disappears, replaced by its evaluated
// value. `console.log(7 + 5)` → token morphs → `console.log(12)` → output 12.
// One animation proves the mental model: JavaScript doesn't print the expression.
// It solves it first, then passes the result to console.log(). This intuition
// transfers to every future concept involving expressions.
export interface EvalBeat {
  kind: 'eval';
  concept?: string;
  coach: string; // framing line: "The computer doesn't print 7 + 5."
  expression: string;
  result: string;
  payoff: string; // coach line after the animation completes
}

// Cause: the causality-first opener, and the very first thing a beginner should
// ever meet. NOT console, NOT syntax — just the relationship "I act → the
// computer reacts." The screen starts almost empty: the Coach says the computer
// is waiting, and one giant button sits under a blinking cursor. The learner
// clicks; the effect SLAMS onto the screen with a particle burst. Only AFTER the
// learner has felt the cause does the optional `reveal` show the instruction that
// produced it (code → computer → output), with zero grammar explanation. This is
// "programming is: you write, the computer reacts" — felt in one click, before a
// single keyword is named.
export interface CauseBeat {
  kind: 'cause';
  concept?: string;
  // Optional coach self-introduction, played once before `waiting` — each
  // line auto-types and auto-advances (tap to skip ahead) with no button, so
  // the very first thing a learner does is not press Continue. Author this
  // ONLY on the first cause beat a brand-new learner will ever see; every
  // other cause beat should omit it and go straight to `waiting`.
  intro?: string[];
  waiting: string;
  button: string;
  effect: string;
  payoff: string;
  // Optional reveal shown after the payoff: the instruction that caused the
  // effect, with an animated code → computer → output flow. Explains NOTHING about
  // the syntax — the only claim is "this instruction made that result."
  reveal?: {
    code: string;
    output: string;
    caption?: string;
  };
}

// QuotesReveal: the interactive "why quotes?" moment. One code line, four acts,
// and the LEARNER drives every transition — they pull the quotes off, they press
// Run, they put the quotes back. Answers "why are there quotes?" within the very
// first lesson, before the word "string" is ever spoken:
//   glow    → quotes pulse amber; learner taps them to strip them off
//   removed → naked word; learner presses Run
//   error   → red slam ("Hello is not defined"); learner taps to restore quotes
//   restored→ quotes spring back, output returns, payoff line, Continue
export interface QuotesRevealBeat {
  kind: 'quotes-reveal';
  concept?: string;
  word?: string; // the text inside the quotes, defaults to 'Hello'
  glowCoach: string; // glow — what quotes mean ("these are just words")
  runCoach: string; // removed — nudge to Run and see what happens
  errorCoach: string; // error — what JS does without quotes (no variables talk)
  restoreCoach: string; // restored — the payoff ("that is the whole model")
}

// A familiar app UI with no code — just labeled values. The learner taps each
// value; everything else fades, a plain-language reading appears ("This is
// text.") and the formal name arrives only as a small whispered tag ("String").
// A field can morph on inspection (Yes → true) to bridge UI language → code
// language. Once every value is inspected, the values slide into colored kind
// cards and the finale line lands. Pattern recognition before vocabulary:
// no definitions, no syntax — the learner leaves able to SEE that "Alex",
// 8, and true are different kinds of things.
export interface ValueTapField {
  label: string;
  value: string;
  morphTo?: string;
  dot?: boolean; // renders a green status dot before the value (live-app feel), hidden once morphed
  reading: string;
  detail?: string;
  tag: string; // the formal name, on the chip, never in the copy
  tone: 'sky' | 'amber' | 'emerald' | 'violet' | 'rose'; // kind-card color
}
export interface ValueTapBeat {
  kind: 'value-tap';
  concept?: string;
  intro: string;
  card: { icon?: string; title: string };
  fields: ValueTapField[];
  // Real code shown under the kind cards. Cashes the tapped values out into declarations so the beat doesn't stay abstract before the handoff.
  codeReveal?: string;
  finale: string; // the payoff line shown once the kind cards land — should create anticipation
  cta?: string; // default "Continue"
}

// Collide: the engineered-surprise opener for "types behave differently".
// Expression buttons with NO answers shown. The learner taps one: the operands
// fly together, collide with a squash, and the result POPS out. `5 + 3 → 8`
// lands as expected; `"5" + "3" → "53"` is the trap — its `reaction` line
// breaks the coach's rhythm ("Wait… why didn't we get 8?"). All cases must run
// before the payoff + Continue appear. Prediction by doing: curiosity is opened
// by a result the learner triggered, never by prose.
export interface CollideCase {
  left: string;
  op: string;
  right: string;
  result: string;
  tone: 'amber' | 'sky'; // number=amber, string=sky — matches the value-tap palette
  reaction?: string; // coach line fired when THIS case lands (the surprise beat)
}
export interface CollideBeat {
  kind: 'collide';
  concept?: string;
  coach: string;
  cases: CollideCase[];
  payoff: string; // coach line once every case has run — bridges to the next beat
}

// Machine: the visual "why" — no prose explanation. Each lane routes its
// operand pair INTO a labeled machine (🔢 Math / 📝 Join text); the machine
// chews (shake + glow) and the result drops out the bottom. Lanes play side by
// side with a stagger so the contrast is watched, not read. Reusable wherever the same inputs need different processing.

// Mirror: the exercise's REAL app, shown read-only beside a theory beat and
// updated as the beat progresses — the Subtotal gets its ₹, the confirmation
// fills in "Ram paid ₹640" as the learner collapses that step. So a beginner is
// never asked to picture the screen they're reasoning about; it's right there,
// and it's pixel-identical to the one they meet in the exercise.
//
// Requires the task to author `appProject`. `when` names a milestone the beat
// emits: every beat emits "start"; `machine` emits "lane-1"…"lane-N" as each
// result lands, then "done"; `reduce` emits "step-1"…"step-N" as each pair
// collapses, then "done". Entries apply in order on top of the freshly loaded
// app, so going back a beat or remounting lands in the right state.
export interface BeatMirror {
  at: {
    when: string;
    set?: { selector: string; text?: string; hidden?: boolean }[];
    point?: string; // ring one element — "look here"
    flash?: string[]; // one pulse on each, when the milestone is first reached
    // Focus the exercise's real script.js on the line this step is about. Matched
    // by CONTENT, not line number, so editing the authored file can't break it:
    // `line` is a substring that identifies the line, `expr` the part to box —
    // drawn in the same style as the beat's own working window.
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
  // Per-side colour when a lane mixes kinds (`"₹" + 640`): the rule being taught
  // is about what EACH side is, so both operands wearing one colour would lie.
  leftTone?: 'amber' | 'sky';
  rightTone?: 'amber' | 'sky';
  // The variable each value came from (`subtotal`, `delivery`), shown above it —
  // so `640` is visibly the same thing the learner will read in the file.
  leftName?: string;
  rightName?: string;
  // The learner sends this pair to a machine themselves instead of watching it
  // go. Only ever on a lane AFTER one that was demonstrated — the rule has to
  // have been shown before it can be applied.
  decide?: boolean;
  // The one-line reading shown once the result lands: what this example proves.
  note?: string;
  // Shown when the pair is sent to the wrong machine. Points at what's on the
  // sides, never just "no".
  wrong?: string;
}
export interface MachineBeat {
  kind: 'machine';
  concept?: string;
  coach: string;
  actionLabel?: string; // the run button, default "Run both"
  lanes: MachineLane[];
  // ONE LANE AT A TIME, learner-advanced. Without it every lane runs on a single
  // press — which is fine for two lanes side by side, and unreadable for three
  // beside a mirrored app: the lanes overlap each other, and each result lands
  // on the same frame as the app row it's supposed to be connected to, so the
  // one correspondence the beat exists to draw is the thing you cannot watch.
  //
  // Stepped, a lane is presented (`line-N`), run or chosen, its result lands and
  // HOLDS, and only then does the app light up (`lane-N`). Two milestones per
  // lane, so nothing ever moves in both columns at once.
  stepped?: boolean;
  // Stepped mode: the coach line while a `decide` lane waits to be sent
  // somewhere. Phrase it as the rule's own question.
  ask?: string;
  nextLabel?: string; // default "Next line"
  payoff: string;
  mirror?: BeatMirror;
}

// Mismatch: the callback beat — re-anchors the abstract surprise in an app the
// learner already built (the Player Profile). Two demos on the card: the WRONG
// job (Alex + John → AlexJohn, wobble + ❓ — true but obviously absurd) and the
// RIGHT job (5 + 3 → 8, clean ✓). Ends on the one-line moral. Deliberately
// honest: string + string really does join in JS, so the "wrong" result is the
// real result — shown as absurd, never faked as an error.
export interface MismatchDemo {
  label: string;
  left: string;
  right: string;
  result: string;
  caption: string; // one-line read of what happened
}
export interface MismatchBeat {
  kind: 'mismatch';
  concept?: string;
  coach: string;
  card: { icon?: string; title: string };
  wrong: MismatchDemo; // the absurd one — wobbles, gets the ❓ treatment
  right: MismatchDemo; // the clean one — lands with a ✓
  payoff: string;
}

// Operate: the topic-defining picture for Operators. Two values sit in their
// own boxes; an operator pulls from both and a THIRD, brand-new box is born
// below with the result. The source boxes stay full — that stillness is the
// lesson, because the mistake beginners make is assuming the result is put
// back into one of them.
//
// The real line of code (`code`) is revealed underneath once the result lands,
// BEFORE the payoff speaks — an earlier version had the coach say "that symbol
// is an operator" while nothing but boxes and a bare glyph were on screen, so
// "that symbol" pointed at nothing. The payoff then renders as a reaction
// beneath the code it is reacting to, not as a swap of the setup line at the
// top of the beat.
//
// `swap` is the cheap way to introduce the other three symbols: the learner
// taps `+ - * /` on a neutral pair and watches the new value recompute. Four
// symbols, learner-driven, no extra beat — and it reinforces "operator → new
// value" four more times instead of asserting it in a footnote.
//
// Deliberately built to carry EVERY theory moment in the topic, not just
// arithmetic — the visual identity across them is the thesis (an operator
// takes values and produces a value, whether that value is 685 or true):
//
//   640 + 45          → 685     arithmetic
//   "2" + 1           → "21"    the same + with a different job
//   playerLevel >= 10 → true    comparison
//   true && false     → false   logical
export interface OperateBeat {
  kind: 'operate';
  concept?: string;
  coach: string; // setup line, stays at the top for the whole beat
  left: { label?: string; value: string };
  op: string;
  right: { label?: string; value: string };
  result: { label?: string; value: string };
  // When authored, the beat's picture is the RECEIPT in the stage column and the
  // boxes are NOT drawn — a real artifact and an abstract diagram of the same
  // event are two pictures of one thing, and the receipt is the one the story is
  // about. The beat emits `result` when the operator has run, which is what the
  // panel's derived row waits on (`after: 'result'`).
  //
  // Dropping the boxes here also closes a leak: they stamp "unchanged" on both
  // sources the moment the result lands, which pre-answers the predict that
  // follows ("what does the Price line show now?"). The receipt shows the same
  // fact WITHOUT saying it — a copy travels, the sources stay full — and the
  // words arrive as a row `tag` once the learner has answered.
  panel?: BeatPanel;
  actionLabel?: string; // the run button, default "Run it"
  code?: string; // the real line, revealed under the boxes with its operator highlighted
  swap?: {
    intro?: string;
    name?: string; // variable name in the rendered line; defaults to "answer"
    left: string;
    right: string;
    // `means` is the plain-word reading shown under each chip — 'multiply',
    // not '×'. It is what actually teaches the unfamiliar symbols.
    ops: { op: string; result: string; means?: string }[];
  };
  payoff: string; // the gold line — renders BELOW the code, as a reaction to it
}

// Reduce: the learner IS JavaScript, working a multi-operator line one operator
// at a time. The line stays in code form; a window covers the first two values
// and everything to its right is blurred out — JavaScript can't see it yet. The
// learner answers one yes/no question about the pair, and the pair collapses IN
// PLACE into its value (the same collapse `eval` showed with `7 + 5 → 12` in the
// first topic), then the window slides right.
//
// Built because a watched animation of the same thing (a result box carrying up
// into the next step) did not land. The confusion isn't "the result carries" —
// it's that a person reads `"₹" + 640 + 45`, spots the two numbers, and assumes
// JavaScript pairs the values that belong together. It doesn't look ahead. So:
//   · `pickFirst` asks which two get combined first, surfacing that belief
//   · the window makes "only two at a time" physical
//   · the learner makes each decision, so the surprising result is THEIR
//     conclusion from a rule they applied — and a wrong answer is caught at the
//     exact step the misconception lives, not at the end
//
// Generic over the question: `+` asks "is either side text?"; `&&` can ask "is
// the left side false?".
export interface ReduceValue {
  text: string; // as written, quotes included: '"₹"', '640'
  kind: 'number' | 'text' | 'boolean';
  // Where the value comes from. A real variable name (`subtotal`) makes the beat
  // open on the line AS WRITTEN and flip each name to its value; anything else
  // ("the sentence so far") is just a label above the value.
  name?: string;
}
export interface ReduceBeat {
  kind: 'reduce';
  concept?: string;
  coach: string;
  values: ReduceValue[]; // left to right
  source?: string;
  ops: string[]; // between them — length values.length - 1
  // Omit `question`/`choices` once the rule has already been taught: each pair
  // then collapses on one button press (`stepLabel`) instead of being quizzed —
  // the learner still paces every `+`, they just aren't asked the rule again.
  question?: string;
  // `icon` and `does` make each choice say what it DOES — "join" and "add" read
  // as synonyms to a beginner until each is shown doing something different.
  choices?: { id: string; label: string; icon?: string; does?: string }[];
  stepLabel?: string; // no-question mode's button, default "Run the next +"
  steps: {
    answer?: string; // the choice id that's right for THIS pair
    result: ReduceValue; // what the pair collapses into
    wrong?: string; // caught at this step, pointing at what's on screen

    // join: '"₹640" + 45 → "₹64045"', add: '"₹640" + 45 → 685'. The learner sees
    // both outcomes and has to decide which rule JavaScript actually follows.
    preview?: Record<string, string>;
  }[];
  // Before any stepping, and before `pickFirst`: commit to the final answer,
  // verdict shown at the end.
  predict?: { prompt: string; options: { label: string; correct?: boolean; feedback: string }[] };
  // Then: "which two get combined first?" — learner taps two values.
  pickFirst?: { prompt: string; right: string; wrong: string };
  // Once solved: every step as its own row (`"₹" + 640 → "₹640"`), derived from
  // `values` and `steps` — the result of each step visibly becomes the next value.
  recap?: boolean;
  code?: string; // optional: the same shape in real code, shown once solved
  // Once solved: what a person expected beside what JavaScript did, with the step
  // that made text marked — so the payoff is a picture, not a sentence to decode.
  compare?: {
    expected: { code: string; result: string; label?: string };
    actual: { code: string; result: string; marked?: string; label?: string }; // `marked`: the substring to tag "already text"
  };
  payoff: string;
  mirror?: BeatMirror;
}

// Ask: a comparison as a real-world question. The roller-coaster sign ("you
// must be 120 cm or more") beside one line of code: the learner steps the
// child's height, and the child, the code line and the stored answer move
// together — the answer flips at exactly the limit. Once they've seen both a
// yes and a no, the payoff names the terms. With `unpack`, the line is worked
// out underneath itself on every tap. With `ops`, the beat becomes a screen of
// its own: the sign's other questions lead, and the payoff waits until each
// has been tried. Drawn by `HeightCheck`, the same picture the exercise binds
// to the learner's own variables.
export type ComparisonOp = '>=' | '>' | '<' | '<=' | '===' | '!==';

export interface AskBeat {
  kind: 'ask';
  concept?: string;
  coach: string;
  name: string;
  resultName: string;
  initial: number;
  min: number;
  max: number;
  step?: number; // default 5
  limit: number;
  op: ComparisonOp;
  valueLabel?: string;
  // Work the line out underneath itself: `height >= 120` → `110 >= 120` →
  // "Is 110 120 or more?" → `false`. One-line beats only.
  unpack?: boolean;
  // A second line on the ruler, joined with `&&`: `height >= 120 && height < 190`.
  // The payoff then waits until the learner has seen the child below the band,
  // inside it, and above it — each line failing on its own.
  and?: { op: ComparisonOp; limit: number };
  // A second way in, joined with `||`: `height >= 120 || withAdult`. A grown-up
  // appears beside the child when it's true. The payoff waits until the learner
  // has seen the child kept off (short, alone), let on by height alone, and let
  // on by the grown-up alone — each side opening the gate by itself.
  or?: { name: string; initial: boolean; on: string; off: string };
  sign?: string; // what the sign says, when the rule wording won't do
  ruler?: { from: number; to: number; tick: number };
  payoff: string; // shown once the learner has seen both answers (or tried every op)
  // A screen of operator chips, leading the beat. Each rewrites the sign, the
  // code and the worked-out question; the payoff waits until all are tried.
  ops?: {
    intro: string;
    note?: string; // one line under the chips
    list: ComparisonOp[];
  };
}

// The coach hands over a capstone's requirement by handing over the FINISHED
// product — running, and genuinely clickable. The learner taps +, ticks the box,
// watches the button refuse; then they build it from an empty project.
//
// Requires the task to author `demoApp`. That is the demo's OWN copy of the
// product, not the exercise's: the exercise starts with no files, so it has
// nothing to show, and the finished version has to live somewhere the learner
// can use it before they begin.
//
// The steps are spoken by `CoachIntro`: the learner acts and the coach narrates.
// The last steps are where the
// requirement is handed over: point at a row, say what it does, and end by
// saying what to go and build.
export interface DemoBeat {
  kind: 'demo';
  concept?: string;
  headline?: string;
  steps: {
    say: string;
    point?: string;
    await?: 'tap';
    nudge?: string;
    button?: string;
  }[];
}

type Beat =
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

export interface TheorySection {
  title: string;
  // Rendered via TheoryFlow (beats) — see BEATS section above.
  beats?: Beat[];
}

export interface ModuleTopic {
  id: string;
  title: string;
  theory?: TheorySection[];
  exercises?: TopicTask[];
}

// What the capstone's opening walkthrough, and the coach's help answers, are
// made of: lines the coach says and the spots on screen it points at.

export type TourRegion = 'explorer' | 'editor' | 'browser' | 'console' | 'task' | 'submit';

export type TourTarget =
  | { region: TourRegion }
  | { file: string }
  | { line: string; file: string }
  /** A line (or `lineNo`..`toLine`) by number. For the learner's own code,
   *  where a line's text can repeat and only its position is certain. */
  | { file: string; lineNo: number; toLine?: number }
  | { app: string };

/** A line the coach says: `say` is the short caption on screen, `voice` the
 *  fuller spoken version (pre-generated audio, see scripts/tour-voice.mjs). */
type TourLine = { say: string; voice: string };

/** One beat of the capstone's cold open. The caption shows and the voice plays
 *  while the pointer sits on `at`; code in `type` is typed at the same time. */
export type TourStep = TourLine & {
  id: string;
  /** Starts a chapter, shown in the player's chapter strip. */
  chapter?: string;
  at?: TourTarget;
  create?: { file: string; language: 'html' | 'css' | 'javascript' };
  /** Typed in live. Appended, or, with `before`, typed in just ahead of the
   *  text (e.g. a `<script>` tag typed in before `</body>`). */
  type?: { file: string; code: string; fast?: boolean; before?: string };
  /** Switch the editor to this file when the step starts. */
  open?: string;
  /** Mid-sentence pointer moves, timed to when `word` is spoken. */
  cues?: { word: string; at: TourTarget; say?: string }[];
  /** A moment that waits for the learner, instead of playing on. */
  await?: {
    tapFile?: string;
    tapApp?: string;
    /** Change the text of the first `<h1>` in `file` away from `original`. */
    editHeading?: { file: string; original: string };
    /** Change the value `name` is declared with in `file` to exactly `to`. */
    editValue?: { file: string; name: string; to: string };
    nudge: TourLine;
    wrong?: TourLine;
    success: TourLine & { at?: TourTarget };
  };
  /** Ms the caption holds when there is no audio. Defaults from word count. */
  hold?: number;
};
