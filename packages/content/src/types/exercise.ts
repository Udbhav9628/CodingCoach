import type { Beat } from './beats';
import type { SourceHintSpec, StarterKeep } from '@coding-coach/sandbox';
import type { TourStep } from './tour';

// Never echo the learner's own output as hero text: it breaks as soon as the output is a
// sentence. `subline` and `teaser` stay separate so they render as two tiers.
export interface Celebration {
  badge: string;
  headline: string;
  subline?: string;
  teaser?: string;
  cta?: string;
}

export interface PageChange {
  selector: string;
  text?: string;
  hidden?: boolean;
}

export interface Goal {
  label: string;
  /** One sentence for a task they have not reached yet. */
  detail: string;
  /** In index.html once this goal's page is in, so `bringIn` isn't typed twice. It never decides
   *  whether the goal shows (saved progress does), so deleting markup can't hide a goal. */
  marker?: string;
  /** Typed by the coach once the goal before passes. The first goal has none: the tour builds it. */
  bringIn?: TourStep[];
  showMe: { point?: string; say: string; set?: PageChange[] }[];
}

export interface TopicTask {
  id: string;
  task: string;
  appProject?: {
    // May be empty with `editable: 'open'`.
    files: {
      name: string;
      language: 'html' | 'css' | 'javascript';
      content: string;
      // Lock by file, never by line: a one-line editable region points straight at the bug.
      readOnly?: boolean;
    }[];
    // Runs in a fresh copy of the app on Submit and must click something, so a typed-in answer
    // fails. `detail` states the symptom, never the expected value. A task has this or `review`.
    check?: string;
    // Submit asks the coach instead of running `check`: the model reads the learner's files against
    // `target` and decides pass or fail. For a page whose source is the point (a tag left open, the
    // wrong tag), which a script reading the rendered page can't judge. `checklist` is what it must
    // hold, as outcomes; `target` is the page it should match.
    review?: { target: string; checklist: string[] };
    // `'open'`: the learner adds and deletes files, an empty project is normal, and work survives
    // a reload. `'fixed'` (default): the file list is fixed.
    editable?: 'fixed' | 'open';
    maxFiles?: number;
    // Unlisted ids are described from the page itself.
    pageSpots?: Record<string, string>;
    site?: { title: string; url: string };
    // A goal passes only if it passes for every order; `check` gets the current one as `__order`.
    // The first is the order the task describes, and its values must all differ: inputs are found
    // by value (withInputs), since the learner picks the names. When none is found, the goal `label` fails
    // with `missing` as its detail.
    orders?: {
      file: string;
      list: Record<string, string | number | boolean>[];
      label: string;
      missing: string;
    };
    // The page before any goal, where the Task walkthrough starts.
    showBlank?: PageChange[];
    // Read from the source, because the rendered page can't show a missing closing tag or a typo.
    sourceHints?: SourceHintSpec;
    keep?: StarterKeep;
    goals?: Goal[];
    // Plays once per learner. Files the coach types become read-only.
    tour?: {
      steps: TourStep[];
      leaveAt?: { file: string; line: string };
    };
  };
  // The finished page for the `demo` beat. Not graded.
  demoApp?: {
    files: { name: string; language: 'html' | 'css' | 'javascript'; content: string }[];
  };
  celebration?: Celebration;
  theory?: TheorySection[];
}

export interface TheorySection {
  title: string;
  beats?: Beat[];
}

/** A lesson as a whole, in plain words: what it is for, not its steps. The coach uses it to talk about a
 *  lesson the learner hasn't started. */
export interface LessonOverview {
  /** Why the lesson exists, in one or two sentences. */
  goal: string;
  /** The ideas they leave with, one per line. */
  learn: string[];
  /** How the lesson goes, in a sentence or two. */
  how: string;
  /** What they can do afterwards, and where it shows up in what they build. */
  after: string;
}

export interface ModuleTopic {
  id: string;
  title: string;
  overview?: LessonOverview;
  exercises?: TopicTask[];
}
