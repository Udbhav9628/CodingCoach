import type { ModuleTopic, TourStep } from '../../types';
import { filesAt } from '../../projects/tourFiles';
import { HTML_2_TOPIC_ID } from '../routes';
import { quizmeAppPiece } from '../../projects/quizme/quizmeApp';
import { htmlPage, inBody } from '../htmlPage';
import {
  MAKE_QUIZ_LESSON_1,
  MAKE_QUIZ_LESSON_2,
  MAKE_QUIZ_LESSON_2_HTML,
  MAKE_QUIZ_TEXT,
} from '../../projects/quizme/makeQuizScreen';

// Lesson 2 in three parts, on the learner's page from Lesson 1. First the real Make a quiz form, where the
// learner types into the notes box. Then, in their file between the line under the heading and the tip, the
// coach builds a different form: the box Riya uses to change a question. It makes an input and the learner
// types into it; it says HTML has two types of tags (paired and void), joins words to the box with a label,
// adds a placeholder (an attribute), makes a textarea and a button. Last it briefs the task on the real form,
// removes its own lines and hands over. The learner writes the form's pieces, and Submit asks the coach. The
// coach's lines are the question editor's, never the Make a quiz form's, so nothing it types is the answer.
//
// div, class and id are not here: on a page with no CSS or JS they change nothing the learner can see. They
// arrive where they are needed (class in CSS 1, div in CSS 2, id in JS 4).

const FILE = 'index.html';
const [HEADING, , TIP] = MAKE_QUIZ_TEXT.map(({ tag, text }) => `<${tag}>${text}</${tag}>`);

/** Lesson 1's finished page: where this lesson starts. */
const START = [
  { name: FILE, language: 'html' as const, content: htmlPage(inBody(MAKE_QUIZ_LESSON_1)) },
];
// The real form, styled as the app styles it, between the words Lesson 1 made.
const SCREEN = quizmeAppPiece(MAKE_QUIZ_LESSON_2_HTML, 820);

const QUESTION_HINT = 'Type the question';
// The coach's lines, as they stand before it removes them: each one typed in just above the tip.
const DEMO = `<label>Question <input placeholder="${QUESTION_HINT}"></label>
    <textarea></textarea>
    <button>Save</button>
    `;

const STEPS: TourStep[] = [
  {
    id: 'html2-form',
    chapter: 'A form',
    wide: true,
    preview: SCREEN,
    at: { app: '#createForm' },
    cues: [
      { word: 'types a title', at: { app: '#quizTitle' } },
      { word: 'pastes her notes', at: { app: '#notes' } },
      { word: 'presses a button', at: { app: '#generateBtn' } },
      { word: 'Now you try', at: { app: '#notes' } },
    ],
    say: 'A form: boxes you type in, and buttons you press. Type in the notes box.',
    voice:
      'This is the Make a quiz page, with its form. A form has boxes you type in, and buttons you press. Riya types a title here. She pastes her notes here. Then she presses a button. Now you try. Type anything in the big notes box.',
    await: {
      typeApp: 'textarea',
      nudge: {
        say: 'Click the big box, then type.',
        voice: 'Click the big box under the title, then type anything.',
      },
      success: {
        say: 'That box is HTML. Today you make boxes and buttons.',
        voice: 'Good. That box is HTML. Today you make boxes and buttons like these.',
      },
    },
  },
  {
    id: 'html2-page',
    chapter: 'Boxes',
    open: FILE,
    at: { file: FILE, lineNo: 7, toLine: 9 },
    cues: [
      { word: 'goes between', at: { file: FILE, lineNo: 8, toLine: 9 } },
      { word: 'a different box', at: { region: 'editor' } },
    ],
    say: 'Your page from lesson one. The form goes between these lines.',
    voice:
      'This is your page from lesson one. The heading, the line under it, and the tip. The form goes between the line and the tip. But first, I show you how boxes work, with a different box.',
  },
  {
    id: 'html2-input',
    type: { file: FILE, code: '<input>\n    ', before: TIP },
    at: { file: FILE, line: '<input>' },
    cues: [{ word: 'I type input', typeHere: true }],
    say: 'input makes a box you can type in.',
    voice:
      'When Riya checks her quiz, she can change a question. She types it in a box. I make that box. I type input, between two signs.',
  },
  {
    id: 'html2-input-try',
    at: { app: 'input' },
    say: 'There is a box on the page. Type in it.',
    voice: 'Look at the page. There is a box. Now you try. Click the box, and type a question.',
    await: {
      typeApp: 'input',
      nudge: {
        say: 'Click the box on the page, then type.',
        voice: 'Click the small box on the page, then type anything.',
      },
      success: {
        say: 'One tag made a box you can type in.',
        voice: 'It works. One tag made a box you can type in.',
      },
    },
  },
  {
    id: 'html2-two-types',
    chapter: 'Two types of tags',
    at: { file: FILE, line: '<input>' },
    cues: [
      { word: 'paired tags', at: { file: FILE, line: HEADING } },
      { word: 'h1 holds', at: { file: FILE, line: HEADING, part: MAKE_QUIZ_TEXT[0].text } },
      { word: 'void tags', at: { file: FILE, line: '<input>' } },
      { word: 'nothing inside', at: { file: FILE, line: '<input>' } },
    ],
    caption: 'Paired tags: <h1>words</h1>. Void tags: <input>, with nothing inside.',
    say: 'HTML has two types of tags: paired tags and void tags.',
    voice:
      'HTML has two types of tags. The first type: paired tags. They have an opening tag and a closing tag. h1 holds words between its two tags, so it needs both. The second type: void tags. A void tag is only one tag. There is nothing inside an input: you type on the page, not in the code. So it has no closing tag.',
  },
  {
    id: 'html2-label-word',
    chapter: 'Words for a box',
    type: { file: FILE, code: 'Question ', before: '<input>' },
    at: { file: FILE, line: '<input>' },
    cues: [{ word: 'I type the word', typeHere: true }],
    say: 'A box needs words, so people know what to type.',
    voice:
      'A box needs words, so people know what to type in it. I type the word Question, before the box.',
  },
  {
    id: 'html2-label',
    wrap: { file: FILE, text: 'Question <input>', tag: 'label' },
    at: { file: FILE, line: '<label>' },
    cues: [
      { word: 'I put label tags', typeHere: true },
      { word: 'paired tag', at: { file: FILE, line: '<label>', part: '</label>' } },
    ],
    say: 'label puts the word and the box together.',
    voice:
      'Now the word and the box belong together. I put label tags around both. label is a paired tag: the word and the box are inside it.',
  },
  {
    id: 'html2-label-page',
    at: { app: 'label' },
    say: 'Click the word: the box is ready for typing.',
    voice:
      'On the page, it looks the same. But click the word Question. The box is ready for typing. The label joins them.',
  },
  {
    id: 'html2-placeholder',
    chapter: 'Attributes',
    type: { file: FILE, code: ` placeholder="${QUESTION_HINT}"`, before: '></label>' },
    at: { file: FILE, line: '<label>' },
    cues: [
      { word: 'I add it', typeHere: true },
      { word: 'an attribute', at: { file: FILE, line: '<label>', part: 'placeholder' } },
      { word: 'Look at the box', at: { app: 'input' } },
    ],
    caption: 'An attribute: placeholder="Type the question", inside the tag.',
    say: 'An attribute is extra information, inside the tag.',
    voice:
      'The box is empty. A grey hint helps. I add it inside the tag: the word placeholder, then the hint in quotes. This is an attribute: extra information, inside the tag. Look at the box. The hint is grey. When you type, it goes away.',
  },
  {
    id: 'html2-textarea',
    chapter: 'Many lines',
    type: { file: FILE, code: '<textarea></textarea>\n    ', before: TIP },
    at: { file: FILE, line: '<textarea>' },
    cues: [
      { word: 'I type textarea', typeHere: true },
      { word: 'bigger box', at: { app: 'textarea' } },
      { word: 'paired tag', at: { file: FILE, line: '<textarea>', part: '</textarea>' } },
    ],
    say: 'input holds one line. textarea holds many lines.',
    voice:
      'An input holds one line. For many lines, like a long message, I type textarea. It makes a bigger box. textarea can hold words inside it, so it is a paired tag: it has a closing tag.',
  },
  {
    id: 'html2-button',
    chapter: 'Buttons',
    type: { file: FILE, code: '<button>Save</button>\n    ', before: TIP },
    at: { file: FILE, line: '<button>' },
    cues: [
      { word: 'I type it', typeHere: true },
      { word: 'Press it', at: { app: 'button' } },
    ],
    say: 'A button. HTML makes it; JavaScript makes it do something.',
    voice:
      'Last, a button. Riya presses Save to keep her question. button is a paired tag: the word Save is inside it. I type it. Press it on the page. Nothing happens yet. HTML makes the button. JavaScript makes it do something. That comes later.',
  },
  {
    id: 'html2-task',
    chapter: 'Your task',
    wide: true,
    preview: SCREEN,
    at: { app: '#createForm' },
    cues: [
      { word: 'Title', at: { app: '#quizTitle' } },
      { word: 'Your name', at: { app: '#makerName' } },
      { word: 'the notes', at: { app: '#notes' } },
      { word: 'grey hint', at: { app: '#notes' } },
      { word: 'three buttons', at: { app: '#countToggle' } },
      { word: 'Generate', at: { app: '#generateBtn' } },
      { word: 'look plain', at: { app: '#createForm' } },
    ],
    caption: 'Yours will look plain, and the buttons do nothing yet. That is correct.',
    say: 'Your turn: make this form in HTML.',
    voice:
      'Now it is your turn. Make this form in HTML. A box for the Title, with its word. A box for Your name, with its words. A box for the notes. Notes are long: which box holds many lines? Give it the same grey hint. Then three buttons: 5, 10 and Generate. Your form will look plain, and the buttons do nothing yet. That is correct.',
  },
  {
    id: 'html2-handover',
    open: FILE,
    at: { file: FILE, lineNo: 7, toLine: 10 },
    cues: [
      {
        word: 'I remove my lines',
        at: { file: FILE, lineNo: 9, toLine: 11 },
        change: { file: FILE, from: DEMO, to: '\n    ' },
      },
      { word: 'stays', at: { file: FILE, lineNo: 7, toLine: 10 } },
      { word: 'between the line', at: { file: FILE, lineNo: 9 } },
      { word: 'Watch the page', at: { region: 'browser' } },
      { word: 'press Submit', at: { region: 'submit' } },
      { word: 'tap Coach', at: { region: 'coach' } },
    ],
    say: 'My lines go. Your page stays. Write the form between the line and the tip.',
    voice:
      'Now I remove my lines. Your page from lesson one stays. Write the form between the line under the heading and the tip. Watch the page while you type. When it is all there, press Submit. I will check it. If you are stuck, tap Coach and ask me.',
    recap: [
      'A form has boxes to type in and buttons to press: `<input>`, `<textarea>` and `<button>`.',
      'HTML has two types of tags. **Paired tags** have an opening tag and a closing tag: `<button>Save</button>`.',
      '**Void tags** are only one tag, because nothing goes inside them: `<input>`.',
      '`<label>` puts the words and the box together.',
      'An **attribute** is extra information inside a tag: `placeholder="Type the question"`.',
    ],
  },
];

export const html2Form: ModuleTopic = {
  id: HTML_2_TOPIC_ID,
  title: 'Form pieces',
  overview: {
    goal: "Make the form of QuizMe's Make a quiz page in HTML: boxes to type in and buttons to press.",
    learn: [
      'A form is boxes to type in and buttons to press: input for one line, textarea for many, button.',
      'HTML has two types of tags. Paired tags have an opening and a closing tag. Void tags, like input, are one tag, because nothing goes inside them.',
      'label puts the words for a box together with the box.',
      'An attribute is extra information inside a tag, like placeholder, the grey hint in a box.',
    ],
    how: 'You start on your page from lesson one. You type into the real Make a quiz form. Then the coach builds a different form in your file, while you watch, and you try the box it makes. Then you write the Make a quiz form between the line under the heading and the tip. Press Submit, and the coach checks it.',
    builds:
      "The form in the middle of QuizMe's Make a quiz screen: the Title and Your name boxes, the notes box where a student pastes a unit, and the 5, 10 and Generate buttons. It is the part a student uses to turn their notes into a quiz. In this lesson it only appears on the page; it looks like QuizMe after CSS, and its buttons work after JavaScript.",
  },

  exercises: [
    {
      id: 'html-2-form-1',
      task: "Make the form of QuizMe's Make a quiz page in HTML, between the line under the heading and the tip: the Title and Your name boxes with their words, the notes box with its grey hint, and the 5, 10 and Generate buttons.",
      appProject: {
        files: filesAt(STEPS, STEPS.length, START),
        review: {
          target: htmlPage(inBody(MAKE_QUIZ_LESSON_2)),
          checklist: [
            'The Title box and the Your name box each have their words, joined to the box.',
            'The notes box holds many lines, and shows the grey hint "Paste one unit of notes here".',
            'There are three buttons: 5, 10 and Generate →.',
            "The form is between the line under the heading and the tip, in the screen's order, and the heading, the line and the tip are still there.",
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
