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
    // Submit asks the coach: the model reads the learner's files against `target` and decides pass or
    // fail. For a page whose source is the point (a tag left open, the wrong tag), which a script
    // reading the rendered page can't judge. `checklist` is what it must hold, as outcomes; `target` is
    // the page it should match.
    review: { target: string; checklist: string[] };
    // `'open'`: the learner adds and deletes files, an empty project is normal, and work survives
    // a reload. `'fixed'` (default): the file list is fixed.
    editable?: 'fixed' | 'open';
    maxFiles?: number;
    // Plays once per learner. Files the coach types become read-only.
    tour?: {
      steps: TourStep[];
      /** The id of the step that sets the task: the coach says it again when the learner taps Task. */
      brief?: string;
      /** The page the tour opens on, when it builds on an earlier lesson's. Absent: an empty project. */
      start?: { name: string; language: 'html' | 'css' | 'javascript'; content: string }[];
    };
  };
  celebration?: Celebration;
}

/** A lesson as a whole, in plain words: what it is for, not its steps. The coach uses it to talk about a
 *  lesson the learner hasn't started. */
interface LessonOverview {
  /** Why the lesson exists, in one or two sentences. */
  goal: string;
  /** The ideas they leave with, one per line. */
  learn: string[];
  /** How the lesson goes, in a sentence or two. */
  how: string;
  /** Which part of the QuizMe app this lesson builds, and what that part is for on the real screen. */
  builds: string;
}

export interface ModuleTopic {
  id: string;
  title: string;
  overview?: LessonOverview;
  exercises?: TopicTask[];
}
