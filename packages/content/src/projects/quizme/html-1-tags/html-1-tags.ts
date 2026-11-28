import type { ModuleTopic, TourStep } from '../../../types';
import { filesAt } from '../../tourFiles';
import { QUIZME_NAME } from '../../../constants';
import { HTML_1_TOPIC_ID } from '../../routes';
import { QUIZME_HERO, quizmeAppPiece } from '../quizmeApp';
import { MAKE_QUIZ_LESSON_1, MAKE_QUIZ_LESSON_1_HTML } from '../makeQuizScreen';

// Lesson 1 in three parts. First the coach shows what HTML is made of, in three animations: QuizMe's Make a
// quiz page with its words lifting out of it, the CSS removed from them, then the HTML file they come from.
// Then, in the editor, it makes index.html, puts tag pairs around two lines of the home page, runs the heading
// through h1 to h6, and builds the frame every page has (doctype, html, head with a title, body) around them.
// Next it briefs the task on the real screen's words, removes its own lines from body, and hands over. The
// learner writes the three (heading, the line under it, the tip) inside the frame, and Submit asks the coach
// whether it matches. The coach's lines are the home page's, never the Make a quiz screen's, so nothing it
// types is the answer. The form between those words is Capstone 1's.
//
// Many learners read English as a second language: short sentences, everyday words, one name for each thing
// ("CSS", "tag", "remove"), and every idea the voice says is also on screen.

const FILE = 'index.html';
// The real screen's words, styled as the app styles them, at the width they have in the app.
const TARGET = quizmeAppPiece(MAKE_QUIZ_LESSON_1_HTML, 820);

const T = QUIZME_HERO.title;
const S = QUIZME_HERO.sub;
// The two home page lines with their tags.
const TAGGED = `<h1>${T}</h1>\n<p>${S}</p>`;

/** A whole page: the frame every HTML file has, with `inside` (lines indented for their place) in its body. */
const page = (inside: string) => `<!DOCTYPE html>
<html>
  <head>
    <title>${QUIZME_NAME}</title>
  </head>
  <body>
${inside}  </body>
</html>`;
const indent = (lines: string) =>
  lines
    .split('\n')
    .filter(Boolean)
    .map((line) => `    ${line}\n`)
    .join('');
// The frame as the coach first types it, every line at the left edge, then moved in to show what is inside.
const FRAME_FLAT = `<html>
<head>
<title>${QUIZME_NAME}</title>
</head>
<body>
${TAGGED}
</body>
</html>`;
const FRAMED = page(indent(TAGGED));

// An animation's beats are its cue words, so each one must first appear in its line after the one before.
const STEPS: TourStep[] = [
  {
    id: 'html1-page',
    chapter: 'What is HTML',
    wide: true,
    scene: 'makeQuizPage',
    at: { region: 'browser' },
    cues: [
      { word: 'these words' },
      { word: 'The heading' },
      { word: 'line under it' },
      { word: 'tip' },
    ],
    say: 'Look at these words: the heading, the line under it and the tip.',
    voice:
      'This is QuizMe. Riya wants a quiz for her class. This is the page where she makes it. Now look at these words. The heading. The line under it. And the tip at the bottom.',
  },
  {
    id: 'html1-no-css',
    wide: true,
    scene: 'removeCss',
    at: { region: 'browser' },
    cues: [
      { word: 'has CSS' },
      { word: 'colour, size' },
      { word: 'remove the CSS' },
      { word: 'colour is gone' },
      { word: 'still here' },
    ],
    say: 'I removed the CSS. The words are still here.',
    voice:
      'This page has CSS. CSS gives it colour, size and place. Now I remove the CSS. The colour is gone. The words move to the left. But the words are still here.',
  },
  {
    id: 'html1-file',
    wide: true,
    scene: 'thisIsHtml',
    at: { region: 'browser' },
    cues: [
      { word: 'this file' },
      { word: 'This is HTML' },
      { word: 'same words' },
      { word: 'look at the heading' },
      { word: 'goes around' },
      { word: 'opening tag' },
      { word: 'closing tag' },
      { word: 'has a slash' },
      { word: 'h1 means' },
      { word: 'other two' },
    ],
    say: 'This is HTML: the same words, with tags around them.',
    voice:
      'Where do the words come from? From this file. This is HTML. It has the same words as the page. Now look at the heading. A pair of tags goes around it. An opening tag at the start. A closing tag at the end. The closing tag has a slash. That is the only change. h1 means main heading. So the heading is big on the page. The other two lines get p tags. Next, I show you how to write it.',
  },
  {
    id: 'html1-create',
    chapter: 'Tags',
    create: { file: FILE, language: 'html' },
    at: { region: 'explorer' },
    cues: [
      { word: 'press plus', at: { region: 'newFile' } },
      { word: 'type its name', at: { region: 'explorer' }, typeHere: true },
      { word: 'dot html, tells', at: { file: FILE, part: '.html' } },
      { word: 'The name, index', at: { file: FILE, part: 'index' } },
    ],
    say: 'A new file: index.html.',
    voice:
      'Now we write HTML. First, a new file. I press plus, and type its name: index dot html. The end, dot html, tells the browser: this is a web page. The name, index, means: the first page of a website.',
  },
  {
    id: 'html1-heading-line',
    type: { file: FILE, code: T },
    at: { region: 'editor' },
    cues: [{ word: 'First, the heading', typeHere: true }],
    say: 'Two lines from the QuizMe home page. First, the heading.',
    voice: 'Now two lines from the QuizMe home page. First, the heading.',
  },
  {
    id: 'html1-sentence-line',
    type: { file: FILE, code: `\n${S}` },
    at: { region: 'editor' },
    cues: [{ word: 'press Enter', typeHere: true }],
    say: 'I press Enter, and type the sentence.',
    voice: 'Then I press Enter, and type the sentence under it.',
  },
  {
    id: 'html1-run-on',
    at: { file: FILE, lineNo: 1, toLine: 2 },
    cues: [
      { word: 'On the page', at: { app: 'body' } },
      { word: 'see which part', at: { app: 'body' } },
    ],
    say: 'Enter does not make a new line on the page.',
    voice:
      'There are no tags yet. In the code, I pressed Enter, so there are two lines. On the page, there is one long line. Enter does not make a new line on the page. The browser cannot see which part is the heading. We tell it, with tags.',
  },
  {
    id: 'html1-h1',
    wrap: { file: FILE, text: T, tag: 'h1' },
    at: { file: FILE, line: T },
    cues: [
      { word: 'I put h1 tags', typeHere: true },
      { word: 'at the start', at: { file: FILE, line: T, part: '<h1>' } },
      { word: 'at the end', at: { file: FILE, line: T, part: '</h1>' } },
      { word: 'with a slash', at: { file: FILE, line: T, part: '/' } },
    ],
    say: 'I put h1 tags around the heading.',
    voice:
      'The first line is the main heading. So I put h1 tags around it. One tag at the start. One tag at the end, with a slash.',
  },
  {
    id: 'html1-h1-page',
    at: { app: 'h1' },
    say: 'Now the heading is big and bold.',
    voice: 'Look at the page. Now the heading is big and bold. It is on its own line.',
  },
  {
    id: 'html1-tag',
    at: { file: FILE, line: T, part: '<h1>' },
    cues: [
      { word: 'a name', at: { file: FILE, line: T, part: 'h1' } },
      { word: 'this sign', at: { file: FILE, line: T, part: '<' } },
      { word: 'and this sign', at: { file: FILE, line: T, part: '>' } },
    ],
    say: 'A tag is a name between two signs.',
    voice:
      'Look at one tag. A tag has a name. Here the name is h1. The name is between two signs: this sign, and this sign.',
  },
  {
    id: 'html1-p',
    wrap: { file: FILE, text: S, tag: 'p' },
    at: { file: FILE, line: S },
    cues: [
      { word: 'I put p tags', typeHere: true },
      { word: 'at the start', at: { file: FILE, line: S, part: '<p>' } },
      { word: 'at the end', at: { file: FILE, line: S, part: '</p>' } },
      { word: 'with a slash', at: { file: FILE, line: S, part: '/' } },
    ],
    say: 'I put p tags around the paragraph.',
    voice:
      'The second line is a paragraph. The tag for a paragraph is p. I put p tags around it. One at the start. One at the end, with a slash.',
  },
  {
    id: 'html1-p-page',
    at: { app: 'p' },
    say: 'The words are the same. Only the tags are new.',
    voice:
      'Look at the page. Now there is a heading, and a paragraph under it. The words are the same. Only the tags are new.',
  },
  {
    id: 'html1-element',
    at: { file: FILE, line: T },
    cues: [
      { word: 'opening tag', at: { file: FILE, line: T, part: '<h1>' }, say: 'The opening tag.' },
      {
        word: 'the content',
        at: { file: FILE, line: T, part: T },
        say: 'The content: the words people see.',
      },
      { word: 'closing tag', at: { file: FILE, line: T, part: '</h1>' }, say: 'The closing tag.' },
      {
        word: 'a slash',
        at: { file: FILE, line: T, part: '/' },
        say: 'The same tag, with a slash: here it ends.',
      },
      {
        word: 'one element',
        at: { file: FILE, line: T },
        say: 'Opening tag, content, closing tag: one element.',
      },
    ],
    say: 'Now the names of the parts.',
    voice:
      'Now the names of the parts. This is the opening tag. This is the content: the words people see. This is the closing tag. It is the same as the opening tag, with one change: a slash. The slash means: the heading ends here. The three together make one element.',
  },
  {
    id: 'html1-levels',
    at: { file: FILE, line: T },
    cues: [
      { word: 'Two.', change: { file: FILE, from: `<h1>${T}</h1>`, to: `<h2>${T}</h2>` } },
      { word: 'Three.', change: { file: FILE, from: `<h2>${T}</h2>`, to: `<h3>${T}</h3>` } },
      { word: 'Four.', change: { file: FILE, from: `<h3>${T}</h3>`, to: `<h4>${T}</h4>` } },
      { word: 'Five.', change: { file: FILE, from: `<h4>${T}</h4>`, to: `<h5>${T}</h5>` } },
      { word: 'Six.', change: { file: FILE, from: `<h5>${T}</h5>`, to: `<h6>${T}</h6>` } },
      {
        word: 'back to h1',
        change: { file: FILE, from: `<h6>${T}</h6>`, to: `<h1>${T}</h1>` },
      },
    ],
    say: 'Six heading tags, h1 to h6. The number is the level.',
    voice:
      'HTML has six heading tags, from h1 to h6. The number is the level. Watch the heading on the page. Two. Three. Four. Five. Six. h1 is the most important, and the biggest. h6 is the least important. Our line is the main heading, so it goes back to h1.',
  },
  {
    id: 'html1-doctype',
    chapter: 'The page frame',
    type: { file: FILE, code: '<!DOCTYPE html>\n', before: TAGGED },
    at: { file: FILE, line: '<!DOCTYPE html>' },
    cues: [{ word: 'I type the first line', typeHere: true }],
    say: 'Every HTML file starts with this line.',
    voice:
      'A real page puts these lines inside a frame. Every HTML file has the same frame, so every browser can read it. I type the first line. It tells the browser: this is HTML.',
  },
  {
    id: 'html1-html',
    wrap: { file: FILE, text: TAGGED, tag: 'html', lines: true },
    at: { file: FILE, line: '<html>' },
    cues: [
      { word: 'I put html tags', typeHere: true },
      { word: 'Everything on the page', at: { file: FILE, lineNo: 2, toLine: 5 } },
    ],
    say: 'Everything on the page goes inside html.',
    voice: 'Then I put html tags around everything. Everything on the page goes inside them.',
  },
  {
    id: 'html1-body',
    wrap: { file: FILE, text: TAGGED, tag: 'body', lines: true },
    at: { file: FILE, line: '<body>' },
    cues: [
      { word: 'I put body tags', typeHere: true },
      { word: 'Everything people see', at: { file: FILE, lineNo: 3, toLine: 6 } },
    ],
    say: 'Everything people see goes inside body.',
    voice:
      'Then I put body tags around the two lines. Everything people see on the page goes inside body.',
  },
  {
    id: 'html1-head',
    type: { file: FILE, code: '<head>\n</head>\n', before: '<body>' },
    at: { file: FILE, line: '<head>' },
    cues: [{ word: 'I put head tags', typeHere: true }],
    say: 'head holds information about the page.',
    voice:
      'Above body, I put head tags. head holds information about the page. People do not see it on the page.',
  },
  {
    id: 'html1-title',
    type: { file: FILE, code: `<title>${QUIZME_NAME}</title>\n`, before: '</head>' },
    at: { file: FILE, line: '<title>' },
    cues: [
      { word: 'I type the title', typeHere: true },
      { word: 'Look at the tab', at: { region: 'tab' } },
    ],
    say: 'The title shows in the tab.',
    voice: 'Inside head, I type the title. Look at the tab: the title shows there.',
  },
  {
    id: 'html1-inside',
    at: { file: FILE, lineNo: 2, toLine: 10 },
    cues: [
      { word: 'body holds', at: { file: FILE, lineNo: 6, toLine: 9 } },
      { word: 'html holds', at: { file: FILE, lineNo: 2, toLine: 10 } },
      {
        word: 'two spaces',
        at: { file: FILE, lineNo: 2, toLine: 10 },
        change: { file: FILE, from: FRAME_FLAT, to: FRAMED.replace('<!DOCTYPE html>\n', '') },
      },
      { word: 'does not change', at: { app: 'h1' } },
    ],
    say: 'An element can hold other elements.',
    voice:
      'An element can hold other elements. body holds the heading and the paragraph. html holds head and body. To show what is inside, we move it in by two spaces. The page does not change.',
  },
  {
    id: 'html1-why',
    at: { file: FILE, lineNo: 1, toLine: 10 },
    cues: [
      { word: 'The first line', at: { file: FILE, line: '<!DOCTYPE html>' } },
      { word: 'head is for', at: { file: FILE, lineNo: 3, toLine: 5 } },
      { word: 'body is for', at: { file: FILE, lineNo: 6, toLine: 9 } },
    ],
    say: 'Every page has this frame, so every browser can read it.',
    voice:
      'Why this frame? Every browser reads a page the same way. The first line says: this is HTML. head is for the browser. body is for people. So every HTML file starts like this.',
  },
  {
    id: 'html1-task',
    chapter: 'Your task',
    wide: true,
    preview: TARGET,
    at: { app: '#makeQuizTop' },
    cues: [
      { word: 'The heading', at: { app: '#createHeading' } },
      { word: 'line under it', at: { app: '#createSub' } },
      { word: 'the tip', at: { app: '#createTip' } },
      { word: 'main heading', at: { app: '#makeQuizTop' } },
      { word: 'look plain', at: { app: '#makeQuizTop' } },
    ],
    caption: 'Yours will look plain. That is correct: the CSS comes later.',
    say: 'Your turn: write these words in HTML.',
    voice:
      'Now it is your turn. Write these words in HTML. Three parts, from top to bottom. The heading. The line under it. And the tip. One of them is the main heading. You decide which. Use the same words. Your page will look plain. That is correct. The CSS comes later. The form goes between them, in a later lesson.',
  },
  {
    id: 'html1-handover',
    open: FILE,
    at: { file: FILE, lineNo: 6, toLine: 9 },
    cues: [
      {
        word: 'I remove my lines',
        at: { file: FILE, lineNo: 6, toLine: 8 },
        change: { file: FILE, from: indent(TAGGED), to: '    \n' },
      },
      { word: 'The frame stays', at: { file: FILE, lineNo: 1, toLine: 9 } },
      { word: 'inside body', at: { file: FILE, lineNo: 6, toLine: 8 } },
      { word: 'Watch the page', at: { region: 'browser' } },
      { word: 'press Submit', at: { region: 'submit' } },
      { word: 'tap Coach', at: { region: 'coach' } },
    ],
    say: 'My lines go. The frame stays. Write inside body.',
    voice:
      'Now I remove my lines. The frame stays. You do not change it. Now the file is yours. Write the three parts inside body. Watch the page while you type. When all three are there, press Submit. I will check it. If you are stuck, tap Coach and ask me.',
    recap: [
      'HTML is the words on the page, with tags around them.',
      'Tags come in pairs: an **opening tag** like `<h1>`, and a **closing tag** like `</h1>`, with a slash.',
      'An **element** is the opening tag, the content and the closing tag.',
      'There are six heading tags, `<h1>` to `<h6>`. The number is the level.',
      'Every page has the same frame: `<!DOCTYPE html>`, then `html`, with `head` and `body` inside it.',
    ],
  },
];

export const html1Tags: ModuleTopic = {
  id: HTML_1_TOPIC_ID,
  title: 'Tags and elements',
  overview: {
    goal: "See what HTML is made of, then write your first HTML: the words of QuizMe's Make a quiz page.",
    learn: [
      'HTML says what is on the page. CSS says how it looks. Remove the CSS, and the words stay.',
      'HTML is the words, with a pair of tags around each part: an opening tag and a closing tag.',
      'The opening tag, the content and the closing tag make one element, like <p>Hello</p>.',
      'Every HTML file has the same frame. head holds information about the page; body holds what people see.',
    ],
    how: "The coach takes the words of QuizMe's Make a quiz page, removes their CSS, and shows you their HTML. Then it makes index.html, puts tags around two lines of the home page, and builds the frame every page has, while you watch. Then you write the Make a quiz page's words inside the frame. Press Submit, and the coach checks it.",
    after:
      'You can write headings and paragraphs. They are the first lines of the Make a quiz page. Next, you add the form between them: the fields and the button.',
  },

  exercises: [
    {
      id: 'html-1-tags-1',
      task: "Write the words of QuizMe's Make a quiz page in HTML: the heading, the line under it and the tip, from top to bottom.",
      appProject: {
        files: filesAt(STEPS, STEPS.length),
        review: {
          target: page(indent(MAKE_QUIZ_LESSON_1)),
          checklist: [
            'The main heading is the line the screen shows biggest.',
            'The other two lines are paragraphs.',
            'The three are inside body, in the order of the screen, top to bottom, and nothing else is on the page.',
            'Every element has its opening tag and its closing tag.',
          ],
        },
        editable: 'open',
        maxFiles: 1,
        tour: { steps: STEPS },
      },
      celebration: {
        badge: 'Your first elements',
        headline: 'You wrote the words of the Make a quiz page in HTML.',
        subline:
          'Tags come in pairs: an opening tag and a closing tag.\nAn element is the opening tag, the content and the closing tag.',
        cta: 'Next up',
      },
    },
  ],
};
