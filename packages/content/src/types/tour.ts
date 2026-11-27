/** A part of the workspace the coach can ring: the panes, and the controls the course intro shows. */
export type TourRegion =
  | 'explorer'
  | 'editor'
  | 'browser'
  | 'console'
  | 'task'
  | 'submit'
  | 'coach'
  | 'lesson'
  | 'pause'
  | 'back'
  | 'speed'
  | 'captions';

export type TourTarget =
  | { region: TourRegion }
  | { file: string }
  /** `part`: just that text within the line, for pointing at one piece of a tag. */
  | { line: string; file: string; part?: string }
  /** A line (or `lineNo`..`toLine`) by number. For the learner's own code,
   *  where a line's text can repeat and only its position is certain. */
  | { file: string; lineNo: number; toLine?: number }
  | { app: string };

/** A line the coach says: `say` is the short caption on screen, `voice` the
 *  fuller spoken version (pre-generated audio, see scripts/tour-voice.mjs). */
type TourLine = { say: string; voice: string };

export type TourStep = TourLine & {
  id: string;
  chapter?: string;
  at?: TourTarget;
  create?: { file: string; language: 'html' | 'css' | 'javascript' };
  /** Typed in live. Appended, or, with `before`, typed in just ahead of the
   *  text (e.g. a `<script>` tag typed in before `</body>`). */
  type?: { file: string; code: string; fast?: boolean; before?: string };
  open?: string;
  /** Shown in the browser pane in place of the learner's page until a step without it. */
  preview?: { name: string; language: 'html' | 'css' | 'javascript'; content: string }[];
  /** A line under the coach's words that stays readable: a rule or a snippet worth keeping in view. */
  caption?: string;
  /** On the last step: what to remember, as short lines on the coach's card. */
  recap?: string[];
  /** Mid-sentence pointer moves, timed to when `word` is spoken. A cue with no `at` keeps the pointer where
   *  it is: it only marks the moment, for an animation to follow. */
  cues?: { word: string; at?: TourTarget; say?: string }[];
  await?: {
    tapFile?: string;
    tapApp?: string;
    /** Change the text of the first element in `file` matching `selector` to something else that isn't empty. */
    editText?: { file: string; selector: string; original: string };
    /** Change the value `name` is declared with in `file` to exactly `to`. */
    editValue?: { file: string; name: string; to: string };
    /** At least `count` elements in `file` match `selector`, each with text in it. */
    addElement?: { file: string; selector: string; count: number };
    /** The file's text has `has` in it and/or no longer has `lacks`. For what the page can't show. */
    source?: { file: string; has?: string; lacks?: string };
    nudge: TourLine;
    /** A second, plainer hint if the first doesn't get them moving; may point at the answer. With `apply`,
     *  the coach makes the change itself (replacing `from` with `to` in `file`) as it says the line. */
    nudge2?: TourLine & {
      at?: TourTarget;
      apply?: { file: string; from: string; to: string };
    };
    wrong?: TourLine;
    success: TourLine & { at?: TourTarget };
  };
  /** Ms the caption holds when there is no audio. Defaults from word count. */
  hold?: number;
};
