// QuizMe's Make a quiz screen: the words around its form (the heading, the line under it, the tip under the
// form), which Lesson 1 builds, and the form's pieces (two fields, the notes box, three buttons), which Lesson 2
// builds. Capstone 1 makes the whole form work. The app's create screen is made from these, so a lesson's target
// is always the real screen, and changes with it.

interface ScreenText {
  tag: 'h1' | 'p';
  className: string;
  id: string;
  text: string;
}

const HEADING: ScreenText = {
  tag: 'h1',
  className: 'page-title center',
  id: 'createHeading',
  text: 'What are you studying?',
};
const SUB: ScreenText = {
  tag: 'p',
  className: 'sub center',
  id: 'createSub',
  text: "Paste your notes. We'll write the questions.",
};
const TIP: ScreenText = {
  tag: 'p',
  className: 'muted small center',
  id: 'createTip',
  text: 'One unit at a time works best · Typed notes beat tables · Takes about 5 seconds',
};

/** The screen's words by name, for drawing or writing them outside the app. */
export const MAKE_QUIZ_WORDS = { heading: HEADING.text, sub: SUB.text, tip: TIP.text };

/** Lesson 1's piece, top to bottom: the heading, the line under it, the tip. */
export const MAKE_QUIZ_TEXT = [HEADING, SUB, TIP];

const element = ({ tag, className, id, text }: ScreenText) =>
  `<${tag} class="${className}" id="${id}">${text}</${tag}>`;

const plain = ({ tag, text }: ScreenText) => `<${tag}>${text}</${tag}>`;

/** The app's words above the form. */
export const MAKE_QUIZ_ABOVE_FORM = `${element(HEADING)}\n          ${element(SUB)}`;
/** The app's tip under the form. */
export const MAKE_QUIZ_TIP = element(TIP);

/** Lesson 1's target: the three in their own tags, in the screen's order, before any class or layout. */
export const MAKE_QUIZ_LESSON_1 = MAKE_QUIZ_TEXT.map((part) => `${plain(part)}\n`).join('');

/** The three as the app styles them, without the form between them, for showing the learner what they build. */
export const MAKE_QUIZ_LESSON_1_HTML = `<div class="narrow" id="makeQuizTop">
  ${MAKE_QUIZ_TEXT.map(element).join('\n  ')}
</div>`;

/** The form's two one-line fields, with the words beside each box. */
const FIELDS = [
  { label: 'Title', id: 'quizTitle' },
  { label: 'Your name', id: 'makerName' },
];
/** The grey hint in the notes box before anything is pasted. */
const NOTES_HINT = 'Paste one unit of notes here';
/** How many questions the toggle offers. */
const COUNTS = [5, 10];
const GENERATE = 'Generate →';
/** What Generate says while the questions are being written. */
const WRITING = 'Writing questions…';

/** The form's words, for drawing or writing the form outside the app (Lesson 2's plain form, the course intro's code, the animations). */
export const MAKE_QUIZ_FORM_PIECES = {
  fields: FIELDS.map(({ label }) => label),
  notesHint: NOTES_HINT,
  counts: COUNTS,
  generate: GENERATE,
  writing: WRITING,
};

/** The app's form, indented for its place on the create screen. */
export const MAKE_QUIZ_FORM_HTML = `<form class="card form" id="createForm" novalidate>
            <div class="form__fields">
${FIELDS.map(({ label, id }) => `              <label class="fld">${label} <input id="${id}" /></label>`).join('\n')}
            </div>
            <label class="notes"><span class="sr">Notes</span><textarea id="notes" rows="9" maxlength="5000" placeholder="${NOTES_HINT}"></textarea></label>
            <div class="form__bar">
              <div class="row-gap">
                <div class="toggle" id="countToggle" role="group" aria-label="Number of questions">
${COUNTS.map((n) => `                  <button type="button" data-count="${n}">${n}</button>`).join('\n')}
                </div>
                <span class="mono muted small" id="charCount"></span>
              </div>
              <button class="btn btn--dark" id="generateBtn" type="button">${GENERATE}</button>
            </div>
          </form>`;

/** Lesson 2's target: Lesson 1's words with the form's pieces between the line under the heading and the tip,
 *  in their own tags, in the screen's order, before any class, id or layout. */
export const MAKE_QUIZ_LESSON_2 = [
  plain(HEADING),
  plain(SUB),
  ...FIELDS.map(({ label }) => `<label>${label} <input></label>`),
  `<textarea placeholder="${NOTES_HINT}"></textarea>`,
  ...COUNTS.map((n) => `<button>${n}</button>`),
  `<button>${GENERATE}</button>`,
  plain(TIP),
]
  .map((line) => `${line}\n`)
  .join('');

/** The whole screen as the app styles it: the words with the form between them, for showing the learner what
 *  they build. */
export const MAKE_QUIZ_LESSON_2_HTML = `<div class="narrow" id="makeQuizScreen">
  ${element(HEADING)}
  ${element(SUB)}
  ${MAKE_QUIZ_FORM_HTML}
  ${element(TIP)}
</div>`;

/** Lesson 3's target, the form's pieces with their classes and the link to the stylesheet (added by the lesson):
 *  the same pieces as Lesson 2, in the same order. The line under the heading and the hints are both `p`, and
 *  the hints get `small`; Generate gets `dark`. Only how pieces look, no layout: CSS 2 adds the card and the flex. */
export const MAKE_QUIZ_LESSON_3 = [
  plain(HEADING),
  plain(SUB),
  ...FIELDS.map(({ label }) => `<label>${label} <input></label>`),
  `<textarea placeholder="${NOTES_HINT}"></textarea>`,
  ...COUNTS.map((n) => `<button>${n}</button>`),
  `<button class="dark">${GENERATE}</button>`,
  `<p class="small">${TIP.text}</p>`,
]
  .map((line) => `${line}\n`)
  .join('');

/** Lesson 3 part 1's goal stylesheet: colours, sizes and centring, with a class for the hints and for Generate.
 *  No box yet (padding, margin, rounded corners are part 2). Named colours, so a learner can read each rule. */
export const MAKE_QUIZ_LESSON_3_CSS = `body { background: whitesmoke; }
h1 { font-size: 40px; text-align: center; }
p { color: grey; text-align: center; }
.small { font-size: 13px; }
.dark { background: black; color: white; }
`;
