import { QUIZME_NAME } from '../../constants';
import { MAKE_QUIZ_LESSON_1, MAKE_QUIZ_LESSON_1_HTML } from '../../projects/quizme/makeQuizScreen';
import { QUIZME_HERO, quizmeAppPiece } from '../../projects/quizme/quizmeApp';
import { filesAt } from '../../projects/tourFiles';
import type { ModuleTopic, TourStep } from '../../types';
import { htmlPage, inBody } from '../htmlPage';
import { HTML_1_TOPIC_ID } from '../routes';

// Lesson 1 in three parts. First the coach shows what HTML is made of, in three animations: QuizMe's Make a
// quiz page with its words lifting out of it, the CSS removed from them, then the HTML file they come from.
// Then, in the editor, it makes index.html, puts tag pairs around two lines of the home page, runs the heading
// through h1 to h6, and builds the frame every page has (doctype, html, head with a title, body) around them.
// Next it briefs the task on the real screen's words, removes its own lines from body, and hands over. The
// learner writes the three (heading, the line under it, the hints at the bottom) inside the frame, and Submit asks the coach
// whether it matches. The coach's lines are the home page's, never the Make a quiz screen's, so nothing it
// types is the answer. The form between those words is Lesson 2's.
//
// Many learners read English as a second language: everyday words, one name for each thing ("CSS", "tag",
// "remove"), and every idea the voice says is also on screen. Each line goes straight to its point and never
// says what the screen already shows; the first one says what the learner is about to see, so it reads the same
// after the course intro or without it.

const FILE = 'index.html';
// The real screen's words, styled as the app styles them, at the width they have in the app.
const TARGET = quizmeAppPiece(MAKE_QUIZ_LESSON_1_HTML, 820);

const T = QUIZME_HERO.title;
const S = QUIZME_HERO.sub;
// The two home page lines with their tags.
const TAGGED = `<h1>${T}</h1>\n<p>${S}</p>`;

// The frame as the coach first types it, every line at the left edge, then moved in to show what is inside.
const FRAME_FLAT = `<html>
<head>
<title>${QUIZME_NAME}</title>
</head>
<body>
${TAGGED}
</body>
</html>`;
const FRAMED = htmlPage(inBody(TAGGED));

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
      { word: 'hints at the bottom' },
    ],
    say: 'What is a web page made of? Start with its words.',
    voice:
      "Let's see what a web page is made of. Start with these words: the heading, the line under it, and the hints at the bottom.",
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
      'This page has CSS. It gives the words their colour, size and place. Now I remove the CSS. The colour is gone and everything moves left, but the words are still here.',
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
      'The words come from this file. This is HTML: the same words as the page, with tags. Look at the heading: a pair of tags goes around it. An opening tag at the start, and a closing tag at the end, which has a slash. h1 means main heading, so it shows big on the page. The other two lines get p tags.',
  },
  {
    id: 'html1-create',
    chapter: 'Tags',
    create: { file: FILE, language: 'html' },
    at: { region: 'explorer' },
    cues: [
      { word: 'press plus', at: { region: 'newFile' } },
      { word: 'type its name', at: { region: 'explorer' }, typeHere: true },
      { word: 'The end, dot html', at: { file: FILE, part: '.html' } },
      { word: 'The name before it', at: { file: FILE, part: 'index' } },
    ],
    say: 'A new file: index.html. The .html is its file extension.',
    voice:
      "Now let's write some. First, a new file. I press plus and type its name: index dot html. The end, dot html, is called the file extension. It tells the browser this is a web page, so every HTML file needs it. The name before it can be anything; index is the usual name for a website's first page.",
  },
  {
    id: 'html1-heading-line',
    type: { file: FILE, code: T },
    at: { region: 'editor' },
    cues: [{ word: 'First, the heading', typeHere: true }],
    say: 'Two lines from the QuizMe home page. First, the heading.',
    voice: "To show you how, I'll use two lines from QuizMe's home page. First, the heading.",
  },
  {
    id: 'html1-sentence-line',
    type: { file: FILE, code: `\n${S}` },
    at: { region: 'editor' },
    cues: [{ word: 'press Enter', typeHere: true }],
    say: 'I press Enter, and type the line under it.',
    voice: 'Then I press Enter and type the line under it.',
  },
  {
    id: 'html1-run-on',
    at: { file: FILE, lineNo: 1, toLine: 2 },
    cues: [
      { word: 'On the page', at: { app: 'body' } },
      { word: 'which part', at: { app: 'body' } },
    ],
    say: 'The browser ignores Enter. Tags tell it what each part is.',
    voice:
      "Two lines in the code, but on the page, one long line. The browser ignores Enter, and it can't tell which part is the heading. Tags tell it.",
  },
  {
    id: 'html1-h1',
    wrap: { file: FILE, text: T, tag: 'h1' },
    at: { file: FILE, line: T },
    cues: [
      { word: 'I put h1 tags', typeHere: true },
      { word: 'both ends', at: { file: FILE, lineNo: 1, parts: ['<h1>', '</h1>'] } },
      { word: 'has a slash', at: { file: FILE, line: T, part: '/' } },
    ],
    say: 'h1 tags on both ends of the heading.',
    voice:
      'The first line is the main heading, so I put h1 tags on both ends. The one at the end has a slash.',
  },
  {
    id: 'html1-h1-page',
    at: { app: 'h1' },
    say: 'Now it is a heading: big, bold, on its own line.',
    voice: "Now it's a heading: big, bold, and on its own line.",
  },
  {
    id: 'html1-tag',
    at: { file: FILE, line: T, part: '<h1>' },
    cues: [
      { word: 'a name', at: { file: FILE, line: T, part: 'h1' } },
      { word: 'angle brackets', at: { file: FILE, lineNo: 1, parts: ['<', '>'] } },
    ],
    say: 'A tag is a name between angle brackets.',
    voice: 'Look closer at one tag. It is a name, h1, between angle brackets.',
  },
  {
    id: 'html1-p',
    wrap: { file: FILE, text: S, tag: 'p' },
    at: { file: FILE, line: S },
    cues: [
      { word: 'I put p tags', typeHere: true },
      { word: 'both ends', at: { file: FILE, lineNo: 2, parts: ['<p>', '</p>'] } },
    ],
    say: 'p tags on both ends of the paragraph.',
    voice: 'The second line is a paragraph, and its tag is p. So I put p tags on both ends.',
  },
  {
    id: 'html1-p-page',
    at: { app: 'p' },
    cues: [
      { word: 'which is the heading', at: { app: 'h1' } },
      { word: 'which is the paragraph', at: { app: 'p' } },
    ],
    say: 'Same words. Now the browser knows what each one is.',
    voice:
      'Same words as before, but now the browser knows which is the heading and which is the paragraph.',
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
        word: 'one element',
        at: { file: FILE, line: T },
        say: 'Opening tag, content, closing tag: one element.',
      },
    ],
    say: 'Opening tag, content, closing tag: one element.',
    voice:
      'These three parts have names: the opening tag, the content, and the closing tag. Together, they make one element.',
  },
  {
    id: 'html1-levels',
    at: { file: FILE, line: T },
    cues: [
      // The heading's tag changes as it is watched, so it is found by its place, not its name.
      { word: 'watch the page', at: { app: 'body > :first-child' } },
      {
        word: 'Two.',
        retype: [
          { file: FILE, from: '<h1>', to: '<h2>' },
          { file: FILE, from: '</h1>', to: '</h2>' },
        ],
      },
      {
        word: 'Three.',
        retype: [
          { file: FILE, from: '<h2>', to: '<h3>' },
          { file: FILE, from: '</h2>', to: '</h3>' },
        ],
      },
      {
        word: 'Four.',
        retype: [
          { file: FILE, from: '<h3>', to: '<h4>' },
          { file: FILE, from: '</h3>', to: '</h4>' },
        ],
      },
      {
        word: 'Five.',
        retype: [
          { file: FILE, from: '<h4>', to: '<h5>' },
          { file: FILE, from: '</h4>', to: '</h5>' },
        ],
      },
      {
        word: 'Six.',
        retype: [
          { file: FILE, from: '<h5>', to: '<h6>' },
          { file: FILE, from: '</h5>', to: '</h6>' },
        ],
      },
      {
        word: 'back to h1',
        retype: [
          { file: FILE, from: '<h6>', to: '<h1>' },
          { file: FILE, from: '</h6>', to: '</h1>' },
        ],
      },
    ],
    say: 'Six heading tags, h1 to h6. The number is the level.',
    voice:
      'HTML has six heading tags, h1 to h6. The number is the level: watch the page. Two. Three. Four. Five. Six. h1 is the biggest and most important. Ours is the main heading, so back to h1.',
  },
  {
    id: 'html1-doctype',
    chapter: 'The page frame',
    type: { file: FILE, code: '<!DOCTYPE html>\n', before: TAGGED },
    at: { file: FILE, line: '<!DOCTYPE html>' },
    cues: [{ word: 'I type the first line', typeHere: true }],
    say: 'Every HTML file starts with this line.',
    voice:
      'Every HTML file puts its lines inside the same frame, so any browser can read it. I type the first line: it says this is HTML.',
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
    voice: 'Next, I put html tags around it all. Everything on the page goes inside them.',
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
    voice: 'Then I put body tags around our two lines. Everything people see goes inside body.',
  },
  {
    id: 'html1-head',
    type: { file: FILE, code: '<head>\n</head>\n', before: '<body>' },
    at: { file: FILE, line: '<head>' },
    cues: [{ word: 'I put head tags', typeHere: true }],
    say: 'head holds information about the page.',
    voice:
      "Above body, I put head tags. head holds information about the page that people don't see.",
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
    voice: 'Inside head, I type the title. Look at the tab: there it is.',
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
      'So elements can hold other elements: body holds the heading and the paragraph, and html holds head and body. To show that, I move each inner line in by two spaces. The page does not change.',
  },
  {
    id: 'html1-why',
    at: { file: FILE, lineNo: 1, toLine: 10 },
    cues: [
      { word: 'The first line', at: { file: FILE, line: '<!DOCTYPE html>' } },
      { word: 'head is for', at: { file: FILE, lineNo: 3, toLine: 5 } },
      { word: 'body is for', at: { file: FILE, lineNo: 6, toLine: 9 } },
    ],
    say: 'Every HTML file starts with this frame.',
    voice:
      'In short: the first line says this is HTML, head is for the browser, and body is for people. Every HTML file starts like this.',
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
      { word: 'the hints', at: { app: '#createTip' } },
      { word: 'main heading', at: { app: '#makeQuizTop' } },
      { word: 'look plain', at: { app: '#makeQuizTop' } },
    ],
    caption: "Yours will look plain. That's fine: the CSS comes later.",
    say: 'Your turn: write these words in HTML.',
    voice:
      "Your turn: write these words in HTML, top to bottom: the heading, the line under it, and the hints. Use the same words, and decide which one is the main heading. Yours will look plain, and that's fine: the CSS comes later, and so does the form between them.",
  },
  {
    id: 'html1-handover',
    open: FILE,
    at: { file: FILE, lineNo: 6, toLine: 9 },
    cues: [
      {
        word: 'I remove my lines',
        at: { file: FILE, lineNo: 6, toLine: 8 },
        change: { file: FILE, from: inBody(TAGGED), to: '    \n' },
      },
      { word: 'The frame stays', at: { file: FILE, lineNo: 1, toLine: 9 } },
      { word: 'inside body', at: { file: FILE, lineNo: 6, toLine: 8 } },
      { word: 'Watch the page', at: { region: 'browser' } },
      { word: 'press Submit', at: { region: 'submit' } },
      { word: 'tap Coach', at: { region: 'coach' } },
    ],
    say: 'My lines go. The frame stays. Write inside body.',
    voice:
      "Now I remove my lines. The frame stays. The file is yours: write the three parts inside body, and watch the page as you type. When all three are there, press Submit and I'll check it. Stuck? Tap Coach and ask me.",
    recap: [
      'HTML is the words on the page, with tags around them.',
      'h1 and p are **paired tags**: an **opening tag** like `<h1>`, and a **closing tag** like `</h1>`, with a slash.',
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
      'HTML is the words, with tags around each part. h1 and p are paired tags: an opening tag and a closing tag.',
      'The opening tag, the content and the closing tag make one element, like <p>Hello</p>.',
      'Every HTML file has the same frame. head holds information about the page; body holds what people see.',
    ],
    how: "The coach takes the words of QuizMe's Make a quiz page, removes their CSS, and shows you their HTML. Then it makes index.html, puts tags around two lines of the home page, and builds the frame every page has, while you watch.",
    builds:
      "The words of QuizMe's Make a quiz screen, without its form: the heading at the top, the line under it, and the hints at the bottom, under where the form will go. They are what a student reads first when they open Make a quiz: what the page is for, and how to get good questions from it.",
  },

  exercises: [
    {
      id: 'html-1-tags-1',
      task: "Write the words of QuizMe's Make a quiz page in HTML: the heading, the line under it and the hints at the bottom, from top to bottom.",
      appProject: {
        files: filesAt(STEPS, STEPS.length),
        review: {
          target: htmlPage(inBody(MAKE_QUIZ_LESSON_1)),
          checklist: [
            'The main heading is the line the screen shows biggest.',
            'The other two lines are paragraphs.',
            'Inside body there is one line for each of the three, in the order of the screen, top to bottom. What each line says does not count.',
            'Each of the three is inside its own pair of tags: an opening tag and a closing tag.',
          ],
        },
        editable: 'open',
        maxFiles: 1,
        tour: { steps: STEPS, brief: 'html1-task' },
      },
      celebration: {
        badge: 'Your first elements',
        headline: 'You wrote the words of the Make a quiz page in HTML.',
        subline:
          'h1 and p are paired tags: an opening tag and a closing tag.\nAn element is the opening tag, the content and the closing tag.',
        cta: 'Next up',
      },
    },
  ],
};
