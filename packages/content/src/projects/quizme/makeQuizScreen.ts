// The words around QuizMe's Make a quiz form: its heading, the line under it, and the tip under the form. Lesson
// 1 builds them, and Capstone 1 builds the form between them. The app's create screen is made from these, so a
// lesson's target is always the real screen, and changes with it.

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

/** Lesson 1's piece, top to bottom: the heading, the line under it, the tip. */
export const MAKE_QUIZ_TEXT = [HEADING, SUB, TIP];

const element = ({ tag, className, id, text }: ScreenText) =>
  `<${tag} class="${className}" id="${id}">${text}</${tag}>`;

/** The app's words above the form. */
export const MAKE_QUIZ_ABOVE_FORM = `${element(HEADING)}\n          ${element(SUB)}`;
/** The app's tip under the form. */
export const MAKE_QUIZ_TIP = element(TIP);

/** Lesson 1's target: the three in their own tags, in the screen's order, before any class or layout. */
export const MAKE_QUIZ_LESSON_1 = MAKE_QUIZ_TEXT.map(
  ({ tag, text }) => `<${tag}>${text}</${tag}>\n`,
).join('');

/** The three as the app styles them, without the form between them, for showing the learner what they build. */
export const MAKE_QUIZ_LESSON_1_HTML = `<div class="narrow" id="makeQuizTop">
  ${MAKE_QUIZ_TEXT.map(element).join('\n  ')}
</div>`;
