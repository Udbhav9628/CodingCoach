/** A part of the workspace the coach can ring: the panes and the header's buttons. */
export type TourRegion =
  | 'explorer'
  | 'editor'
  | 'browser'
  | 'console'
  | 'task'
  | 'submit'
  | 'coach'
  /** The preview's tab, which shows the page's title. */
  | 'tab'
  /** The explorer's button for a new file. */
  | 'newFile';

export type TourTarget =
  | { region: TourRegion }
  /** A file in the explorer; `part` is a piece of its name, like `.html`. */
  | { file: string; part?: string }
  /** `part`: just that text within the line, for pointing at one piece of a tag. `through`: the ring goes on
   *  down to the first line after it with this text, for a block like a whole head or a rule. `parts`: pieces
   *  of those lines, each ringed on its own (each one's first place), like both curly brackets of a rule. */
  | { line: string; file: string; part?: string; through?: string; parts?: string[] }
  /** A line (or `lineNo`..`toLine`) by number. For the learner's own code,
   *  where a line's text can repeat and only its position is certain. `parts`: pieces of those lines, each
   *  ringed on its own, like an opening tag and a closing tag that don't match. */
  | { file: string; lineNo: number; toLine?: number; parts?: string[] }
  | { app: string };

/** An animation a lesson's tour plays in the preview. Lesson 1's: QuizMe's Make a quiz page with its words
 *  lifting out of it, the CSS removed from them, then the HTML file they are made from. */
export type TourScene =
  | 'makeQuizPage'
  | 'removeCss'
  | 'thisIsHtml'
  | 'formArrives'
  | 'formStyled'
  | 'twoTypes'
  | 'labelTies'
  | 'attribute'
  | 'cssLooks'
  | 'ruleParts'
  | 'classSplit'
  | 'formMakeover'
  | 'moveToFile';

/** A change the coach makes to a file at once, with no typing: `from` (its first match) becomes `to`. */
export interface TourChange {
  file: string;
  from: string;
  to: string;
}

/** A line the coach says: `say` is the short caption on screen, `voice` the
 *  fuller spoken version (pre-generated audio, see scripts/tour-voice.mjs). */
type TourLine = { say: string; voice: string };

export type TourStep = TourLine & {
  id: string;
  /** More things lit at the same time as `at`, each ringed on its own. */
  also?: TourTarget[];
  /** A coach reply's beat that goes on with the step before it: that one's words, and any before it in the
   *  same thought, kept in the caption ahead of this one's. It follows them with no pause. */
  said?: string;
  chapter?: string;
  at?: TourTarget;
  /** Made the way the learner would: the coach types its name into the explorer's new-file box, and the
   *  file appears when the name is done. */
  create?: { file: string; language: 'html' | 'css' | 'javascript' };
  /** Typed in live. Appended, or, with `before`, typed in just ahead of the
   *  text (e.g. a `<script>` tag typed in before `</body>`), or with `after`, just after it. */
  type?: { file: string; code: string; fast?: boolean; before?: string; after?: string };
  /** Typed in live: the tag pair put around `text`, the opening tag and then the closing tag. With `lines`,
   *  each tag goes on its own line, around lines of text. The page waits
   *  for both, so it never shows a lone opening tag making the rest of the page part of its element. */
  wrap?: { file: string; text: string; tag: string; lines?: boolean };
  open?: string;
  /** The step plays on the coach's own practice page, never the learner's files. The first step of a run gives
   *  the practice page's files; the steps after it say `true`. The first step without it brings the learner's
   *  files back, as they were. */
  practice?: { name: string; language: 'html' | 'css' | 'javascript'; content: string }[] | true;
  /** Shown in the browser pane in place of the learner's page until a step without it. */
  preview?: { name: string; language: 'html' | 'css' | 'javascript'; content: string }[];
  /** The goal page, labelled Goal, so it can be compared. With `wide`, beside the learner's page across the
   *  workspace; without, beside the editor in place of their page (never all three). A ring on the page
   *  (`at.app`) rings the same words on both. */
  compare?: { name: string; language: 'html' | 'css' | 'javascript'; content: string }[];
  /** Played over the preview, moving on at the step's cue words. For a moment that is a picture of an idea
   *  rather than the learner's real page. */
  scene?: TourScene;
  /** The preview across the workspace, hiding the editor, for a step about the page alone. */
  wide?: boolean;
  /** A line under the coach's words that stays readable: a rule or a snippet worth keeping in view. */
  caption?: string;
  /** On the last step: what to remember, as short lines on the coach's card. */
  recap?: string[];
  /** Mid-sentence pointer moves, timed to when `word` is spoken. A cue with no `at` keeps the pointer where
   *  it is: it only marks the moment, for an animation to follow. A cue's `change` is made as its word is said. */
  cues?: {
    word: string;
    at?: TourTarget;
    /** More things lit with `at` while this word is the latest, like a rule in the code and the heading it
     *  changes on the page. */
    also?: TourTarget[];
    say?: string;
    change?: TourChange;
    /** A change made the way a person makes it, as its word is said: what differs between `from` and `to` is
     *  deleted a character at a time, then typed in. Several are made one after another, like both tags of a
     *  pair. */
    retype?: TourChange | TourChange[];
    /** The step's typing (and the naming of a file it makes) waits for this word. */
    typeHere?: boolean;
    /** As its word is said, the coach drags the bottom-right corner of this box on the page down by `by` pixels,
     *  the way a learner resizes it with the mouse. Point `at` the same box. */
    drag?: { app: string; by: number };
  }[];
  await?: {
    /** The learner types into a box of this tag on the page, like `input`: trying the box the coach made. */
    typeApp?: 'input' | 'textarea';
    /** The learner presses the element on the page with this id, like a button the coach wants them to try. */
    tapApp?: string;
    /** The learner picks an answer, shown as buttons under the line: `answer` is the right one's index. A
     *  wrong pick plays `wrong` and lets them pick again. For a question that checks they know why. */
    choose?: { options: string[]; answer: number };
    /** Said when they pick a wrong answer to `choose`. */
    wrong?: TourLine;
    /** The file's text has `has` in it and/or no longer has `lacks`. For what the page can't show. */
    source?: { file: string; has?: string; lacks?: string };
    nudge: TourLine;
    /** A second, plainer hint if the first doesn't get them moving; may point at the answer. With `apply`,
     *  the coach makes the change itself (replacing `from` with `to` in `file`) as it says the line. */
    nudge2?: TourLine & {
      at?: TourTarget;
      apply?: { file: string; from: string; to: string };
    };
    success: TourLine & { at?: TourTarget };
  };
  /** Who says the line. Absent: the lesson's recorded clip. `browser`: the browser's own voice reads `voice`,
   *  and the cues follow its words. */
  speech?: 'browser';
  /** Ms the caption holds when there is no audio. Defaults from word count. */
  hold?: number;
  /** Ms the step stays on screen after its line ends, before the next one: for an animation that is still
   *  playing out what the line's last words started. */
  linger?: number;
};
