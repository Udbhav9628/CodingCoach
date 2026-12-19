import {
  MAKE_QUIZ_LESSON_2,
  MAKE_QUIZ_LESSON_3,
  MAKE_QUIZ_LESSON_3_CSS,
} from '../../projects/quizme/makeQuizScreen';
import { filesAt } from '../../projects/tourFiles';
import type { ModuleTopic, TourStep } from '../../types';
import { htmlPage, inBody } from '../htmlPage';
import { CSS_1_TOPIC_ID } from '../routes';

// CSS 1, part 1: rules and classes. In the learner's words when they finish: HTML is what is on the page, CSS is
// how it looks, and I can pick any element and change how it looks. Two ideas: a rule (a selector picks
// elements, a property and a value change them) and a class (when two elements of one kind need to look
// different). The box (padding, margin, rounded corners) is part 2.
//
// It is taught as a run of visual problems. Each one is on screen first, then one rule fixes it. The coach works
// on a small Hello World page, with its CSS in a style tag in the same file, so the HTML and the rules that change
// it are side by side. The first rule is typed a piece at a time and each piece is named as it appears. A picture
// then moves the rules into their own file, styles.css, with a link tag, which is how the learner builds their
// page.
//
// The opening is the learner's own Lesson 2 form: plain, then the transformation into the real QuizMe page.
// Learners read English as a second language: short sentences, everyday words, one name for each thing. Every
// line points at what it names as the word is said, and its caption shows the same words, like subtitles.

const FILE = 'index.html';
const PRACTICE = 'practice.html';
const STYLES = 'styles.css';
const BODY_END = '\n  </body>';

/** Lesson 2's finished page: where this lesson starts. */
const START = [
  { name: FILE, language: 'html' as const, content: htmlPage(inBody(MAKE_QUIZ_LESSON_2)) },
];
/** The coach's practice page: the frame, with nothing in it yet. */
const PRACTICE_PAGE = [
  {
    name: PRACTICE,
    language: 'html' as const,
    content: htmlPage('    \n').replace('    \n  </body>', '  </body>'),
  },
];

/** The goal page: the form styled as the goal stylesheet makes it, in a wrapper for its width (as in Lesson 1). */
const GOAL_PREVIEW = [
  {
    name: FILE,
    language: 'html' as const,
    content: `<!DOCTYPE html>
<html>
  <head>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main style="max-width: 820px; margin: 64px auto; padding: 0 16px;">
${MAKE_QUIZ_LESSON_3.split('\n')
  .filter(Boolean)
  .map((line) => `      ${line}`)
  .join('\n')}
    </main>
  </body>
</html>
`,
  },
  { name: STYLES, language: 'css' as const, content: MAKE_QUIZ_LESSON_3_CSS },
];

const STYLE_END = '    </style>';

/** A line said aloud, with the same words shown as its caption, like subtitles. */
const subtitled = (text: string) => ({ say: text, voice: text });

// A rule's later lines are added at its selector's own opening brace (`after`), so they land in the right rule
// even when the learner has changed a value in it.
const LINES: TourStep[] = [
  {
    id: 'css-opening',
    chapter: 'The change',
    wide: true,
    scene: 'formMakeover',
    at: { region: 'browser' },
    cues: [{ word: 'This is your page now' }, { word: 'With CSS' }, { word: 'like this' }],
    // The last piece settles about 3s after "With CSS"; the rest of the line covers about half of that.
    linger: 1500,
    ...subtitled(
      "This is your page now: plain HTML, in the browser's own style. With CSS, it will look like this.",
    ),
  },
  {
    id: 'css-hello',
    chapter: 'What CSS is',
    practice: PRACTICE_PAGE,
    open: PRACTICE,
    type: { file: PRACTICE, code: '\n    <h1>Hello World</h1>', before: BODY_END },
    at: { file: PRACTICE, line: '<h1>' },
    cues: [
      { word: 'one heading', typeHere: true },
      { word: 'Hello World', at: { app: 'h1' }, also: [{ file: PRACTICE, line: '<h1>' }] },
    ],
    ...subtitled('To learn CSS, we start with a small page. It has one heading: Hello World.'),
  },
  {
    id: 'css-what',
    practice: true,
    at: { file: PRACTICE, line: '<h1>' },
    cues: [
      { word: 'HTML makes', at: { file: PRACTICE, line: '<h1>' } },
      { word: 'this heading', at: { app: 'h1' }, also: [{ file: PRACTICE, line: '<h1>' }] },
    ],
    ...subtitled('HTML makes the pieces of a page, like this heading.'),
  },
  {
    id: 'css-looks',
    practice: true,
    wide: true,
    scene: 'cssLooks',
    at: { region: 'browser' },
    cues: [{ word: 'colour' }, { word: 'size' }, { word: 'place' }],
    linger: 1200,
    ...subtitled(
      'CSS changes how the pieces look: their colour, their size, and their place on the page.',
    ),
  },
  {
    id: 'css-head',
    practice: true,
    at: { file: PRACTICE, line: '<head>', through: '</head>' },
    cues: [
      {
        word: 'two parts',
        at: { file: PRACTICE, line: '<head>', through: '</head>' },
        also: [{ file: PRACTICE, line: '<body>', through: '</body>' }],
      },
      {
        word: 'The body',
        at: { file: PRACTICE, line: '<body>', through: '</body>' },
        also: [{ region: 'browser' }],
      },
      { word: 'The head', at: { file: PRACTICE, line: '<head>', through: '</head>' } },
      { word: 'The title', at: { file: PRACTICE, line: '<title>' }, also: [{ region: 'tab' }] },
      { word: 'CSS is a message', at: { file: PRACTICE, line: '<head>', through: '</head>' } },
    ],
    ...subtitled(
      'A page has two parts. The body is what people see on the page. The head is a message for the browser. The title is in the head: the browser shows it on the tab, not on the page. CSS is a message for the browser too. It tells the browser how to show the page. So CSS goes in the head.',
    ),
  },
  {
    id: 'css-style-tag',
    practice: true,
    type: { file: PRACTICE, code: '    <style>\n    </style>\n', before: '  </head>' },
    at: { file: PRACTICE, line: '<style>', through: '</style>' },
    cues: [
      {
        word: 'a style tag',
        typeHere: true,
        at: { file: PRACTICE, line: '<style>', through: '</style>' },
      },
      { word: 'after the title', at: { file: PRACTICE, line: '<title>', through: '</style>' } },
      {
        word: 'a paired tag',
        at: {
          file: PRACTICE,
          line: '<style>',
          through: '</style>',
          parts: ['<style>', '</style>'],
        },
      },
      {
        word: 'between its two tags',
        at: { file: PRACTICE, line: '<style>', through: '</style>' },
      },
    ],
    ...subtitled(
      'We write CSS inside a style tag, after the title. The title usually comes first in the head, so it is easy to find. style is a paired tag, and the CSS goes between its two tags.',
    ),
  },
  {
    id: 'css-rule-selector',
    chapter: 'A rule',
    practice: true,
    type: { file: PRACTICE, code: '      h1 {\n      }\n', before: STYLE_END },
    at: { file: PRACTICE, line: 'h1 {', through: '}' },
    cues: [
      { word: 'plain black', at: { app: 'h1' } },
      { word: 'We want it orange', at: { app: 'h1' } },
      { word: 'which element', typeHere: true, at: { file: PRACTICE, line: '<h1>' } },
      { word: 'here h1', at: { file: PRACTICE, line: 'h1 {', part: 'h1' }, also: [{ app: 'h1' }] },
      {
        word: 'curly brackets',
        at: { file: PRACTICE, line: 'h1 {', through: '}', parts: ['{', '}'] },
      },
      { word: 'go between them', at: { file: PRACTICE, line: 'h1 {', through: '}' } },
    ],
    ...subtitled(
      'Our heading is plain black. We want it orange. A rule starts by saying which element to change: here h1. Then come two curly brackets. The changes go between them.',
    ),
  },
  {
    id: 'css-rule-property',
    practice: true,
    type: { file: PRACTICE, code: '\n        color: orange;', after: 'h1 {' },
    at: { file: PRACTICE, line: 'color: orange' },
    cues: [
      {
        word: 'what to change',
        typeHere: true,
        at: { file: PRACTICE, line: 'color: orange', part: 'color' },
      },
      { word: 'without a u', at: { file: PRACTICE, line: 'color: orange', part: 'color' } },
      { word: 'a colon', at: { file: PRACTICE, line: 'color: orange', part: ':' } },
      { word: 'the new colour', at: { file: PRACTICE, line: 'color: orange', part: 'orange' } },
      { word: 'semicolon', at: { file: PRACTICE, line: 'color: orange', part: ';' } },
      {
        word: 'the heading is orange',
        at: { app: 'h1' },
        also: [{ file: PRACTICE, line: 'color: orange' }],
      },
    ],
    ...subtitled(
      'Between the brackets, we say what to change: color. In CSS it is spelled color, without a u. Then a colon, and the new colour: orange. A semicolon ends the line. Now the heading is orange.',
    ),
  },
  {
    id: 'css-rule-parts',
    practice: true,
    wide: true,
    scene: 'ruleParts',
    at: { region: 'browser' },
    cues: [
      { word: 'selector' },
      { word: 'property' },
      { word: 'value' },
      { word: 'The colon' },
      { word: 'the semicolon' },
    ],
    linger: 1500,
    caption: 'selector { property: value; }',
    ...subtitled(
      'This whole thing is called a rule. Let us name its parts. h1 is the selector: it selects, or picks, the element to change. color is the property: the thing about it we change. orange is the value: what it becomes. The colon sits between the property and the value, and the semicolon ends the line. Every rule you write has this same shape.',
    ),
  },
  {
    id: 'css-learner-colour',
    practice: true,
    at: { file: PRACTICE, line: 'color: orange', part: 'orange' },
    ...subtitled('Now you try. Change orange to another colour, like blue or green.'),
    await: {
      source: { file: PRACTICE, lacks: 'orange' },
      nudge: subtitled('Change the word orange to another colour, like blue.'),
      success: { ...subtitled('Well done. The heading changed colour.'), at: { app: 'h1' } },
    },
  },
  {
    id: 'css-centre-problem',
    chapter: 'Its place',
    practice: true,
    at: { app: 'h1' },
    cues: [
      { word: 'left side', at: { app: 'h1' } },
      { word: 'in the middle', at: { region: 'browser' } },
    ],
    ...subtitled(
      'Now look where the heading sits: on the left side of the page. We want it in the middle.',
    ),
  },
  {
    id: 'css-heading-centre',
    practice: true,
    type: { file: PRACTICE, code: '\n        text-align: center;', after: 'h1 {' },
    at: { file: PRACTICE, line: 'text-align' },
    cues: [
      {
        word: 'text-align',
        typeHere: true,
        at: { file: PRACTICE, line: 'text-align', part: 'text-align' },
      },
      {
        word: 'left, right, or center',
        at: { file: PRACTICE, line: 'text-align', part: 'text-align' },
      },
      { word: 'center puts', at: { file: PRACTICE, line: 'text-align', part: 'center' } },
      { word: 'the same h1 rule', at: { file: PRACTICE, line: 'h1 {', through: '}' } },
      { word: 'in the middle now', at: { app: 'h1' } },
    ],
    ...subtitled(
      'The property for this is text-align. It lines text up on the left, right, or center. The value center puts it in the middle. It goes in the same h1 rule, because it changes the same heading. The heading is in the middle now.',
    ),
  },
  {
    id: 'css-body-problem',
    practice: true,
    at: { region: 'browser' },
    cues: [{ word: 'plain white', at: { region: 'browser' } }],
    ...subtitled(
      'Behind the heading, the whole page is plain white. We want a soft colour behind it.',
    ),
  },
  {
    id: 'css-body',
    practice: true,
    type: {
      file: PRACTICE,
      code: '      body {\n        background: lightyellow;\n      }\n',
      before: STYLE_END,
    },
    at: { file: PRACTICE, line: 'body {', through: '}' },
    cues: [
      { word: 'Everything you see', at: { file: PRACTICE, line: '<body>', through: '</body>' } },
      {
        word: 'a rule for body',
        typeHere: true,
        at: { file: PRACTICE, line: 'body {', part: 'body' },
      },
      { word: 'background', at: { file: PRACTICE, line: 'background', part: 'background' } },
      { word: 'lightyellow', at: { file: PRACTICE, line: 'background', part: 'lightyellow' } },
      { word: 'whole page', at: { region: 'browser' } },
    ],
    ...subtitled(
      'Everything you see is inside body. So we write a rule for body. The property background is the colour behind something. Its value is lightyellow. Now the whole page is light yellow.',
    ),
  },
  {
    id: 'css-lines',
    chapter: 'Classes',
    practice: true,
    type: {
      file: PRACTICE,
      code: '\n    <p>Welcome to my page.</p>\n    <p>Made by Riya, 2nd year.</p>',
      before: BODY_END,
    },
    at: { file: PRACTICE, line: '<p>Welcome', through: 'Made by Riya' },
    cues: [
      {
        word: 'two lines',
        typeHere: true,
        at: { file: PRACTICE, line: '<p>Welcome', through: 'Made by Riya' },
      },
      { word: 'just as dark', at: { app: 'p' } },
    ],
    ...subtitled(
      'Now we add two lines of text under the heading. They are just as dark as the heading. We want them grey, so the heading stands out.',
    ),
  },
  {
    id: 'css-grey-rule',
    practice: true,
    type: { file: PRACTICE, code: '      p {\n        color: grey;\n      }\n', before: STYLE_END },
    at: { file: PRACTICE, line: 'p {', through: '}' },
    cues: [
      {
        word: 'color again',
        typeHere: true,
        at: { file: PRACTICE, line: 'color: grey', part: 'color' },
      },
      { word: 'every p', at: { file: PRACTICE, line: 'p {', part: 'p' }, also: [{ app: 'p' }] },
    ],
    ...subtitled(
      'We already know this property: color again, with the value grey. A rule for p changes every p on the page.',
    ),
  },
  {
    id: 'css-class-split',
    practice: true,
    wide: true,
    scene: 'classSplit',
    at: { region: 'browser' },
    cues: [
      { word: 'Both lines' },
      { word: 'smaller' },
      {
        word: 'a class',
        retype: {
          file: PRACTICE,
          from: '<p>Made by Riya',
          to: '<p class="note">Made by Riya',
        },
      },
      { word: 'only that line' },
    ],
    linger: 1200,
    caption: 'class="note" in the tag, and .note in the rule.',
    ...subtitled(
      'Both lines are grey now. But the second line should also be smaller. A rule for p would make both lines smaller. So we give the second line a name, with a class: note. A rule for note then changes only that line.',
    ),
  },
  {
    id: 'css-class-attr',
    practice: true,
    at: { file: PRACTICE, line: 'class="note"', part: 'class="note"' },
    cues: [
      {
        word: 'like placeholder',
        at: { file: PRACTICE, line: 'class="note"', part: 'class="note"' },
      },
      { word: 'only this line', at: { file: PRACTICE, line: 'class="note"' } },
    ],
    ...subtitled(
      'class is an attribute, like placeholder. It goes in the opening tag of only this line.',
    ),
  },
  {
    id: 'css-note-rule',
    practice: true,
    type: {
      file: PRACTICE,
      code: '      .note {\n        font-size: 14px;\n      }\n',
      before: STYLE_END,
    },
    at: { file: PRACTICE, line: '.note {', through: '}' },
    cues: [
      { word: 'a dot', typeHere: true, at: { file: PRACTICE, line: '.note {', part: '.note' } },
      { word: 'font-size', at: { file: PRACTICE, line: 'font-size', part: 'font-size' } },
      { word: '14px', at: { file: PRACTICE, line: 'font-size', part: '14px' } },
      { word: 'pixels', at: { file: PRACTICE, line: 'font-size', part: 'px' } },
      {
        word: 'only the second line',
        at: { app: '.note' },
        also: [{ file: PRACTICE, line: 'class="note"' }],
      },
    ],
    ...subtitled(
      'A rule for a class starts with a dot, then its name. The dot tells the browser note is a class. The property font-size is the size of the text. Its value is 14px. px means pixels, the tiny dots that make up a screen. Normal text is 16px, so 14px is a little smaller. Now only the second line is smaller.',
    ),
  },
  {
    id: 'css-own-file',
    chapter: 'Its own file',
    practice: true,
    wide: true,
    scene: 'moveToFile',
    at: { region: 'browser' },
    cues: [{ word: 'separate file' }, { word: 'link tag' }, { word: 'void tag' }],
    linger: 1200,
    caption: '<link rel="stylesheet" href="styles.css" />',
    ...subtitled(
      'Real pages keep their CSS in a separate file, called styles.css. A link tag in the head connects that file to the page. Like input, link is a void tag: just one tag.',
    ),
  },
  {
    id: 'css-task',
    chapter: 'Your task',
    wide: true,
    preview: GOAL_PREVIEW,
    at: { app: 'h1' },
    cues: [
      { word: 'The page is light grey', at: { app: 'body' } },
      { word: 'The heading is big', at: { app: 'h1' } },
      { word: 'The line under it is grey', at: { app: 'p' } },
      { word: 'Generate is dark', at: { app: '.dark' } },
      { word: 'The hints are small', at: { app: '.small' } },
    ],
    caption: 'Yours stays plain until you write the CSS.',
    ...subtitled(
      'Your turn. Make your own page look like this, with your own styles.css file. The page is light grey. The heading is big and in the middle. The line under it is grey. Generate is dark, with white words. The hints are small and grey. Some pieces need a class. You decide which ones.',
    ),
  },
  {
    id: 'css-handover',
    open: FILE,
    at: { file: FILE, lineNo: 7, toLine: 15 },
    cues: [
      { word: 'your page', at: { file: FILE, lineNo: 7, toLine: 15 } },
      { word: 'styles.css', at: { region: 'explorer' } },
      { word: 'in the head', at: { file: FILE, lineNo: 3, toLine: 5 } },
      { word: 'Watch the page', at: { region: 'browser' } },
      { word: 'press Submit', at: { region: 'submit' } },
      { word: 'tap Coach', at: { region: 'coach' } },
    ],
    ...subtitled(
      'Now go back to your page. Make a file called styles.css, and link it in the head. Then write your CSS in it. Watch the page change as you write. When it looks right, press Submit, and I will check it. If you get stuck, tap Coach and ask me.',
    ),
    recap: [
      '**HTML** makes the pieces of a page. **CSS** changes how they look: colour, size and place.',
      'CSS is a message for the browser, so it goes in the **head**: in a `<style>` tag, or in its own file.',
      'A rule has a **selector** (which element), a **property** (what to change) and a **value** (what it becomes): `h1 { color: orange; }`.',
      'A **class** names an element that must look different from others of its kind: `class="note"` in the tag, and `.note { ... }` in the rule.',
      'CSS lives in **styles.css**, joined to the page by `<link rel="stylesheet" href="styles.css" />` in the head.',
    ],
  },
];

// This lesson's lines are read by the browser's own voice, not recorded clips.
const STEPS: TourStep[] = LINES.map((step) => ({ ...step, speech: 'browser' }));

export const css1Rules: ModuleTopic = {
  id: CSS_1_TOPIC_ID,
  title: 'Rules and classes',
  overview: {
    goal: 'HTML is what is on the page; CSS is how it looks. The learner leaves able to pick any element and change how it looks, and gives the Make a quiz page its first QuizMe look. This is part 1 of CSS 1; part 2 is the box.',
    learn: [
      'HTML makes the pieces of a page. CSS changes how they look. Rules go in a style tag, or in their own file, styles.css, joined to the page with a link tag.',
      'A rule: a selector picks elements, then a property and a value say what changes.',
      'A class: when two elements of the same kind need to look different, give one a name and style that name.',
    ],
    how: 'You see your form from lesson two go from plain to the real QuizMe page. The coach shows each problem on a small Hello World page, and fixes it with one rule, written in the same file. Then you make styles.css for your own page, link it, and give it its first QuizMe look. Press Submit, and the coach checks it.',
    builds:
      "The first QuizMe look of the Make a quiz page: a light grey page, a big heading in the middle, a grey line under it, a dark Generate button with white words that looks different from 5 and 10, and small grey hints. The boxes and buttons keep the browser's shape; their room inside, room around and rounded corners are part 2. Where the pieces sit comes in CSS 2.",
  },

  exercises: [
    {
      id: 'css-1-rules-1',
      task: 'Make your own styles.css for the Make a quiz page you built, and link it to your HTML. Then give it its first QuizMe look: a light grey page; a big heading in the middle; a grey line under it, also in the middle; a dark Generate button with white words, different from 5 and 10; small grey hints.',
      appProject: {
        files: filesAt(STEPS, STEPS.length, START),
        review: {
          target: htmlPage(inBody(MAKE_QUIZ_LESSON_3)).replace(
            '  </head>',
            '    <link rel="stylesheet" href="styles.css" />\n  </head>',
          ),
          checklist: [
            'The rules live in styles.css, and the page uses that file.',
            'The page has a light grey background.',
            'The heading is big and in the middle.',
            'The line under the heading is grey and in the middle.',
            'The hints are small and grey.',
            'Generate is dark with white words, and looks different from the 5 and 10 buttons.',
            'The two paragraphs look different from each other.',
          ],
        },
        editable: 'open',
        maxFiles: 2,
        tour: { steps: STEPS, brief: 'css-task', start: START },
      },
      celebration: {
        badge: 'Your first styles',
        headline: 'You gave your Make a quiz page its first QuizMe look.',
        subline:
          'A rule picks elements and changes how they look. A class picks out one element when others of its kind must look different.',
        teaser: 'Next, part 2: the box. Room inside, room around, and rounded corners.',
        cta: 'Next up',
      },
    },
  ],
};
