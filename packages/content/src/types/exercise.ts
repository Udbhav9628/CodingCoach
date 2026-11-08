import type { Beat } from './beats';
import type { SourceHintSpec, StarterKeep } from '@coding-coach/sandbox';
import type { TourStep } from './tour';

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
    // Graded against several orders, and `check` receives the current one as `__order`. A
    // goal passes only if it passes for every order, so a typed-in answer can't.
    // The first order is the one the task describes, and its values must all differ: the
    // learner picks their own variable names, so each input is found by the number they
    // gave it (withInputs), never by name. An input they didn't keep in a variable stays
    // as the task gave it. `missing` is shown only when none is found.
    orders?: {
      file: string;
      list: Record<string, string | number | boolean>[];
      missing: string;
    };
    // Tapping Task plays the current goal on the learner's own page. The coach
    // points and talks; `set` is what that spot shows while they do. `showBlank`
    // is the page before any goal, so the walkthrough starts from the dashes.
    showBlank?: PageChange[];
    // Beginner hints read from the learner's source, because the rendered page can't show a missing closing tag or a typo. One hint is shown per failed submit, picked by `kind`.
    sourceHints?: SourceHintSpec;
    // The starter lines each file must keep. A hint's fix button puts them back without touching the learner's own lines.
    keep?: StarterKeep;
    goals?: {
      label: string;
      detail: string;
      /** Text that is in index.html once this goal's page is in. Needed with `bringIn`, so a page that already has it is not typed again. It never decides whether the goal shows: that is the learner's saved progress, so deleting markup can't hide a goal. */
      marker?: string;
      /** The coach types this goal's HTML and CSS once the goal before it passes. The first goal has none: the opening tour builds it. */
      bringIn?: TourStep[];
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
