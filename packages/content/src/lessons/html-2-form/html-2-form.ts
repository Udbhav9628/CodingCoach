import {
  MAKE_QUIZ_LESSON_1,
  MAKE_QUIZ_LESSON_2,
  MAKE_QUIZ_LESSON_2_HTML,
} from '../../projects/quizme/makeQuizScreen';
import { quizmeAppPiece } from '../../projects/quizme/quizmeApp';
import { filesAt } from '../../projects/tourFiles';
import type { ModuleTopic, TourStep } from '../../types';
import { htmlPage, inBody } from '../htmlPage';
import { HTML_2_TOPIC_ID } from '../routes';

// Lesson 2 carries on from Lesson 1's page. An animation shows that page, then the form arriving between its
// lines: what this lesson adds, then CSS sweeping over it into QuizMe's look, all animated.
// Then the coach demonstrates on its own blank practice page, never the learner's file, typing each piece and
// explaining it with an animation: an input the learner types into, the two types of tags (paired and void), a
// label joining a word to its input field, a placeholder (an attribute), a textarea it drags bigger, a button. It briefs the task on the real form and hands back the
// learner's own page from Lesson 1, where they work out what goes where and build the form. Submit asks the
// coach. The practice page is a question editor's, never the Make a quiz form, so nothing it types is the
// answer, and where the form goes is shown in the animation, never said.
//
// The voice follows Lesson 1's: each line goes straight to its point, names a term once in a few words, never
// names what the coach is pointing at, and never says "lesson" out loud.
//
// div, class and id are not here: on a page with no CSS or JS they change nothing the learner can see. They
// arrive where they are needed (class in CSS 1, div in CSS 2, id in JS 4).

const FILE = 'index.html';
const PRACTICE = 'practice.html';
const BODY_END = '\n  </body>';

/** Lesson 1's finished page: where this lesson starts, and what the learner gets back to build on. */
const START = [
  { name: FILE, language: 'html' as const, content: htmlPage(inBody(MAKE_QUIZ_LESSON_1)) },
];
/** The coach's practice page: the frame Lesson 1 taught, with nothing in it yet. */
const PRACTICE_PAGE = [
  {
    name: PRACTICE,
    language: 'html' as const,
    content: htmlPage('    \n').replace('    \n  </body>', '  </body>'),
  },
];
// The real form, styled as the app styles it, between the words Lesson 1 made.
const SCREEN = quizmeAppPiece(MAKE_QUIZ_LESSON_2_HTML, 820);

const QUESTION_HINT = 'Type the question';

const STEPS: TourStep[] = [
  {
    id: 'html2-arrives',
    chapter: 'A form',
    wide: true,
    scene: 'formArrives',
    at: { region: 'browser' },
    cues: [
      { word: 'what we have now' },
      { word: 'the form' },
      { word: 'input fields' },
      { word: 'buttons to press' },
    ],
    say: 'This is what we have now. Next, the form.',
    voice:
      'This is what we have now. Next comes the form: input fields to type in, and buttons to press.',
  },
  {
    id: 'html2-styled',
    linger: 3500,
    wide: true,
    scene: 'formStyled',
    at: { region: 'browser' },
    cues: [{ word: 'With CSS' }, { word: 'look like this' }],
    say: 'With CSS, later, it will look like this.',
    voice: 'With CSS, later, it will look like this.',
  },
  {
    id: 'html2-input',
    chapter: 'Input fields',
    practice: PRACTICE_PAGE,
    open: PRACTICE,
    type: { file: PRACTICE, code: '\n    <input>', before: BODY_END },
    at: { file: PRACTICE, line: '<input>' },
    cues: [
      { word: 'I type input', typeHere: true },
      { word: 'there it is', at: { app: 'input' } },
    ],
    say: 'input makes an input field.',
    voice:
      'First, let me show you how an input field works, on a blank page. I type input, and there it is.',
  },
  {
    id: 'html2-input-try',
    practice: true,
    at: { app: 'input' },
    say: 'Click it and type anything.',
    voice: 'Click it and type anything.',
    await: {
      typeApp: 'input',
      nudge: {
        say: 'Click the input field, then type.',
        voice: 'Click it, then type anything.',
      },
      success: {
        say: 'One tag, and you can type in it.',
        voice: 'One tag, and you can type in it.',
      },
    },
  },
  {
    id: 'html2-two-types',
    chapter: 'Two types of tags',
    practice: true,
    wide: true,
    scene: 'twoTypes',
    at: { region: 'browser' },
    cues: [
      { word: 'Paired tags' },
      { word: 'like QuizMe here' },
      { word: 'Void tags' },
      { word: 'wrap nothing' },
      { word: 'no closing tag' },
    ],
    caption: 'Paired tags: <title>QuizMe</title>. Void tags: <input>, with nothing inside.',
    say: 'HTML has two types of tags: paired tags and void tags.',
    voice:
      "HTML has two types of tags. Paired tags wrap something, like QuizMe here. Void tags, like input, wrap nothing, so there's no closing tag.",
  },
  {
    id: 'html2-label-word',
    chapter: 'Labels',
    practice: true,
    type: { file: PRACTICE, code: 'Question ', before: '<input>' },
    at: { file: PRACTICE, line: '<input>' },
    cues: [
      { word: 'This input field', at: { app: 'input' } },
      { word: 'I type a word', typeHere: true, at: { file: PRACTICE, line: '<input>' } },
    ],
    say: 'A word next to the input field says what it is for.',
    voice: "This input field doesn't say what it's for. So I type a word next to it.",
  },
  {
    id: 'html2-label',
    practice: true,
    wrap: { file: PRACTICE, text: 'Question <input>', tag: 'label' },
    at: { file: PRACTICE, line: '<label>' },
    cues: [
      { word: 'I put label tags', typeHere: true },
      { word: 'around both', at: { file: PRACTICE, line: '<label>' } },
    ],
    say: 'label tags around the word and its field.',
    voice: 'I put label tags around both.',
  },
  {
    id: 'html2-label-ties',
    practice: true,
    wide: true,
    scene: 'labelTies',
    at: { region: 'browser' },
    cues: [{ word: "field's label" }, { word: 'click the word' }, { word: "you're in the field" }],
    say: "The word is the field's label: click it, and you're in the field.",
    voice: "Now the word is the field's label: click the word, and you're in the field.",
  },
  {
    id: 'html2-placeholder',
    chapter: 'Attributes',
    practice: true,
    type: { file: PRACTICE, code: ` placeholder="${QUESTION_HINT}"`, before: '></label>' },
    at: { file: PRACTICE, line: '<label>' },
    cues: [
      { word: 'An empty input field', at: { app: 'input' } },
      { word: 'I add an example', typeHere: true, at: { file: PRACTICE, line: '<label>' } },
    ],
    say: 'An example inside the tag, with placeholder.',
    voice: "An empty input field doesn't show what to write. So I add an example inside the tag.",
  },
  {
    id: 'html2-attribute',
    practice: true,
    wide: true,
    scene: 'attribute',
    at: { region: 'browser' },
    cues: [
      { word: 'called an attribute' },
      { word: 'a name' },
      { word: 'a value' },
      { word: 'shows faint' },
      { word: 'goes away' },
    ],
    caption: 'An attribute: placeholder="Type the question", inside the tag.',
    say: 'An attribute is extra information inside a tag: a name and a value.',
    voice:
      'Extra information inside a tag is called an attribute: a name, then a value in quotes. On the page, the value shows faint, and goes away when you type.',
  },
  {
    id: 'html2-textarea',
    chapter: 'Text areas',
    practice: true,
    type: { file: PRACTICE, code: '\n    <textarea></textarea>', before: BODY_END },
    at: { file: PRACTICE, line: '<textarea>' },
    cues: [
      { word: 'I type textarea', typeHere: true },
      { word: 'a text area', at: { app: 'textarea' } },
      { word: 'pull its corner', at: { app: 'textarea' }, drag: { app: 'textarea', by: 90 } },
      { word: 'paired tag', at: { file: PRACTICE, line: '<textarea>', part: '</textarea>' } },
    ],
    say: 'input holds one line. A text area holds many.',
    voice:
      "For longer text, I type textarea. That's a text area: pull its corner to make it bigger. Text goes inside it, so it's a paired tag.",
  },
  {
    id: 'html2-button',
    chapter: 'Buttons',
    practice: true,
    type: { file: PRACTICE, code: '\n    <button>Save</button>', before: BODY_END },
    at: { file: PRACTICE, line: '<button>' },
    cues: [
      { word: 'I type it', typeHere: true },
      { word: 'Its word goes inside', at: { file: PRACTICE, line: '<button>', part: 'Save' } },
      { word: 'Press it', at: { app: 'button' } },
    ],
    say: 'A button. HTML makes it; JavaScript makes it work.',
    voice:
      "Last, a button. I type it. Its word goes inside, so it's paired too. Press it: nothing happens yet. JavaScript will make it work later.",
  },
  {
    id: 'html2-task',
    chapter: 'Your task',
    wide: true,
    preview: SCREEN,
    at: { app: '#createForm' },
    cues: [
      { word: 'These two input fields', at: { app: '.form__fields' } },
      { word: 'For this one', at: { app: '#notes' } },
      { word: 'same placeholder', at: { app: '#notes' } },
      { word: 'these three buttons', at: { app: '.form__bar' } },
      { word: 'look plain', at: { app: '#createForm' } },
    ],
    caption: "Yours will look plain, and the buttons do nothing yet. That's fine.",
    say: 'Your turn: make this form in HTML.',
    voice:
      "Your turn: make this form in HTML. These two input fields, each with its words. For this one, which tag holds many lines? Give it the same placeholder. Then these three buttons. Yours will look plain and the buttons won't work yet; that's fine.",
  },
  {
    id: 'html2-handover',
    open: FILE,
    at: { file: FILE, lineNo: 6, toLine: 10 },
    cues: [
      { word: 'your page', at: { file: FILE, lineNo: 6, toLine: 10 } },
      { word: 'Watch the page', at: { region: 'browser' } },
      { word: 'press Submit', at: { region: 'submit' } },
      { word: 'tap Coach', at: { region: 'coach' } },
    ],
    say: 'Back to your page. Build the form on it.',
    voice:
      "Now back to your page from last time. Build the form on it, and watch the page as you type. When it's all there, press Submit and I'll check it. Stuck? Tap Coach and ask me.",
    recap: [
      'A form has input fields to type in and buttons to press: `<input>`, `<textarea>` and `<button>`.',
      'HTML has two types of tags. **Paired tags** have an opening tag and a closing tag: `<button>Save</button>`.',
      '**Void tags** are only one tag, because nothing goes inside them: `<input>`.',
      '`<label>` ties a word to its input field: click the word, and you are in the field.',
      'An **attribute** is extra information inside a tag, a name and a value: `placeholder="Type the question"`.',
    ],
  },
];

export const html2Form: ModuleTopic = {
  id: HTML_2_TOPIC_ID,
  title: 'Form pieces',
  overview: {
    goal: "Make the form of QuizMe's Make a quiz page in HTML: input fields to type in and buttons to press.",
    learn: [
      'A form is input fields to type in and buttons to press: input for one line, textarea for many, button.',
      'HTML has two types of tags. Paired tags have an opening and a closing tag. Void tags, like input, are one tag, because nothing goes inside them.',
      'label ties a word to its input field.',
      'An attribute is extra information inside a tag, like placeholder, the faint example text in an input field.',
    ],
    how: 'You see your page from lesson one with the form coming in, and how CSS will style it later. The coach builds a different form on a blank practice page while you watch, and you try the input field it makes. Then you build the Make a quiz form on your own page. Press Submit, and the coach checks it.',
    builds:
      "The form in the middle of QuizMe's Make a quiz screen: the Title and Your name input fields, the notes text area where a student pastes a unit, and the 5, 10 and Generate buttons. It is the part a student uses to turn their notes into a quiz. In this lesson it only appears on the page; it looks like QuizMe after CSS, and its buttons work after JavaScript.",
  },

  exercises: [
    {
      id: 'html-2-form-1',
      task: "Make the form of QuizMe's Make a quiz page in HTML, on your page from last time: the Title and Your name input fields with their words, the notes text area with its placeholder, and the 5, 10 and Generate buttons.",
      appProject: {
        files: filesAt(STEPS, STEPS.length, START),
        review: {
          target: htmlPage(inBody(MAKE_QUIZ_LESSON_2)),
          checklist: [
            'The Title and Your name input fields each have their words, joined to the field.',
            'The notes field holds many lines, and shows the placeholder "Paste one unit of notes here".',
            'There are three buttons: 5, 10 and Generate →.',
            "The form is between the line under the heading and the hints at the bottom, in the screen's order, and the heading, the line and the hints are still there.",
            'Paired tags have their closing tag, and void tags have none.',
          ],
        },
        editable: 'open',
        maxFiles: 1,
        tour: { steps: STEPS, brief: 'html2-task', start: START },
      },
      celebration: {
        badge: 'Your first form',
        headline: 'You made the Make a quiz form in HTML.',
        subline:
          'HTML has two types of tags.\nPaired tags hold something inside them. Void tags, like input, hold nothing, so they have no closing tag.',
        cta: 'Next up',
      },
    },
  ],
};
