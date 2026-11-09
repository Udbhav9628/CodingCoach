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

export type TourStep = TourLine & {
  id: string;
  chapter?: string;
  at?: TourTarget;
  create?: { file: string; language: 'html' | 'css' | 'javascript' };
  /** Typed in live. Appended, or, with `before`, typed in just ahead of the
   *  text (e.g. a `<script>` tag typed in before `</body>`). */
  type?: { file: string; code: string; fast?: boolean; before?: string };
  open?: string;
  /** Mid-sentence pointer moves, timed to when `word` is spoken. */
  cues?: { word: string; at: TourTarget; say?: string }[];
  await?: {
    tapFile?: string;
    tapApp?: string;
    /** Change the text of the first element in `file` matching `selector` to something else that isn't empty. */
    editText?: { file: string; selector: string; original: string };
    /** Change the value `name` is declared with in `file` to exactly `to`. */
    editValue?: { file: string; name: string; to: string };
    nudge: TourLine;
    wrong?: TourLine;
    success: TourLine & { at?: TourTarget };
  };
  /** Ms the caption holds when there is no audio. Defaults from word count. */
  hold?: number;
};
