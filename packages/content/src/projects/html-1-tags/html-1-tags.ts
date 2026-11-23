import type { ModuleTopic, TourStep } from '../../types';
import { filesAt } from '../tourFiles';
import { invoiceSummary } from '../invoice-summary';
import { HTML_1_TOPIC_ID } from '../routes';

const FILE = 'index.html';
const STUDIO = `<p>MERCER STUDIO</p>
`;
const HEADING = `<h1>Invoice INV-1042</h1>
`;

// The finished invoice page, shown at the recap. It is the page the first project builds.
const FINISHED_PAGE = invoiceSummary.exercises![0].demoApp!.files;

const STEPS: TourStep[] = [
  {
    id: 'html1-p',
    chapter: 'Watch',
    create: { file: FILE, language: 'html' },
    type: { file: FILE, code: STUDIO },
    at: { file: FILE, line: 'MERCER STUDIO' },
    cues: [
      { word: 'opening tag', at: { file: FILE, line: 'MERCER STUDIO', part: '<p>' } },
      { word: 'content', at: { file: FILE, line: 'MERCER STUDIO', part: 'MERCER STUDIO' } },
      { word: 'closing tag', at: { file: FILE, line: 'MERCER STUDIO', part: '</p>' } },
    ],
    say: 'Opening tag, content, closing tag.',
    voice:
      'Watch me write the first line. This is the opening tag. It says: a paragraph starts here. This is the content, the words people see. And this is the closing tag. The same word, with a slash.',
  },
  {
    id: 'html1-element',
    at: { file: FILE, line: 'MERCER STUDIO' },
    caption: 'Opening tag + content + closing tag = one element.',
    say: 'Together, the three make one element.',
    voice:
      'Put the three together and you get one element. An element is an opening tag, the content, and a closing tag.',
  },
  {
    id: 'html1-h1',
    type: { file: FILE, code: HEADING },
    at: { file: FILE, line: 'Invoice INV-1042' },
    cues: [{ word: 'preview', at: { app: 'h1' } }],
    caption: 'h1 = the main heading. p = a paragraph.',
    say: 'The tag name decides what the browser shows.',
    voice:
      'On the next line, a different tag. H 1 means the main heading. Look at the preview: big and bold. P is a paragraph, H 1 is a heading. The tag name decides what the browser shows.',
  },
  {
    id: 'html1-edit',
    chapter: 'Your turn',
    at: { file: FILE, line: 'MERCER STUDIO', part: 'MERCER STUDIO' },
    say: 'Your turn. Change MERCER STUDIO to your own name or business.',
    voice:
      'Your turn. Change MERCER STUDIO to your own name or business. Only change the words between the tags.',
    await: {
      editText: { file: FILE, selector: 'p', original: 'MERCER STUDIO' },
      nudge: {
        say: 'Only change the words between the tags.',
        voice: 'No rush. Click on the words MERCER STUDIO and type your own. Leave the tags alone.',
      },
      nudge2: {
        say: 'Change the highlighted words.',
        voice: 'These are the words to change. The pointy brackets stay exactly as they are.',
        at: { file: FILE, line: 'MERCER STUDIO', part: 'MERCER STUDIO' },
      },
      success: {
        say: 'Your name is on the page.',
        voice: 'There it is. Your name, on the page. You changed what the page says.',
        at: { app: 'p' },
      },
    },
  },
  {
    id: 'html1-add',
    at: { file: FILE, line: '</h1>' },
    say: 'Add one more paragraph under the heading: Thank you for your business.',
    voice:
      'Now add one more paragraph, under the heading. It should say: Thank you for your business.',
    await: {
      addElement: { file: FILE, selector: 'p', count: 2 },
      nudge: {
        say: 'Copy the shape: opening tag, words, closing tag.',
        voice:
          'Take your time. A paragraph has an opening tag, then the words, then a closing tag.',
      },
      nudge2: {
        say: 'Same shape as this line, but with new words.',
        voice:
          'Look at this line. Write another one just like it, on a new line under the heading.',
        at: { file: FILE, line: '<p>' },
      },
      success: {
        say: 'Two paragraphs and a heading.',
        voice: 'Nice. Two paragraphs and a heading. You are writing H T M L.',
        at: { app: 'p:last-of-type' },
      },
    },
  },
  {
    id: 'html1-break',
    chapter: 'Break it',
    at: { file: FILE, line: '</h1>', part: '/' },
    say: 'Now break it on purpose. Delete the / in the closing h1 tag.',
    voice:
      "Now let's break it on purpose. In the closing H 1 tag, delete the slash. Watch what the page does.",
    await: {
      source: { file: FILE, lacks: '</h1>' },
      nudge: {
        say: 'Delete just the slash in the closing h1 tag.',
        voice: 'Find the closing H 1 tag, the one with a slash, and delete only the slash.',
      },
      nudge2: {
        say: 'This slash.',
        voice: 'This is the slash. Delete it.',
        at: { file: FILE, line: '</h1>', part: '/' },
      },
      success: {
        say: 'Look at the preview. The text after the heading turned big and bold too.',
        voice:
          'Look at the preview. The text after the heading turned big and bold too. There was no error message. The browser just guessed.',
        at: { app: 'h1:last-of-type' },
      },
    },
  },
  {
    id: 'html1-fix',
    at: { file: FILE, line: '<h1>' },
    caption: "The browser doesn't show an error. It guesses. So always close your tags.",
    say: 'Put the slash back to fix it.',
    voice: 'Now put the slash back, and watch the page recover.',
    await: {
      source: { file: FILE, has: '</h1>' },
      nudge: {
        say: 'Type the slash back in: </h1>',
        voice: 'The closing tag needs its slash back. It goes right after the little bracket.',
      },
      success: {
        say: 'Fixed. Closed tags keep the page the way you meant it.',
        voice: 'Fixed. The page is back to normal. Always close your tags.',
        at: { app: 'h1' },
      },
    },
  },
  {
    id: 'html1-capstone',
    chapter: 'Recap',
    preview: FINISHED_PAGE,
    at: { region: 'browser' },
    caption: '<p class="invoice__studio">MERCER STUDIO</p>',
    say: 'This line is from the real invoice. Same p, same words.',
    voice:
      'Here is a real line from the invoice you will build in your first project. Same P, same words. The class part is new. You will meet it in lesson 5.',
    recap: [
      'A **tag** is a word in < >.',
      'An **element** is an opening tag, content, and a closing tag.',
      '`h1` is the heading and `p` is a paragraph.',
    ],
  },
];

const CHECK = `const text = (el) => ((el && el.textContent) || "").trim();
const headings = [...document.querySelectorAll("h1")];
const h1 = headings[0];
const paragraphs = [...document.querySelectorAll("p")];
const studio = paragraphs[0];
const after = paragraphs.filter((p) => h1 && !h1.contains(p) &&
  (h1.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING));
return [
  { label: "The page has a main heading, closed properly",
    pass: headings.length === 1 && !!text(h1) && !h1.querySelector("p, h1"),
    detail: headings.length ? "Something after the heading ended up inside it." : "There's no heading on the page." },
  { label: "The studio name has been changed",
    pass: !!studio && !!text(studio) && text(studio) !== "MERCER STUDIO",
    detail: "The studio name is still the one the coach typed, or is empty." },
  { label: "There is a line of text under the heading",
    pass: after.some((p) => !!text(p)),
    detail: paragraphs.length < 2 ? "The page only has one paragraph." : "No paragraph under the heading has any words in it." },
];
`;

export const html1Tags: ModuleTopic = {
  id: HTML_1_TOPIC_ID,
  title: 'Tags and elements',
  overview: {
    goal: 'Write your first lines of HTML. HTML is what puts every word on a web page: the big Invoice INV-1042 heading, the client name, each line of the bill all come from lines of HTML.',
    learn: [
      'A piece of the page is written between two tags, like <p>Hello</p>. The <p> at the start opens it, the </p> at the end closes it.',
      'The word inside the tag decides how it shows: <h1> makes a big heading, <p> makes a normal line of text.',
      'Forget a closing tag and the page shows no error. It just comes out wrong, so you learn to check your tags.',
    ],
    how: 'The coach types two lines first and you watch them appear on the page. Then you put your own name on the page, add a thank-you line, break a tag on purpose to see what happens, and fix it.',
    after:
      'You can write simple lines of HTML yourself. They are the first lines of the invoice page you build in project 1.',
  },

  exercises: [
    {
      id: 'html-1-tags-1',
      task: 'Your page shows your own name or business name, then a main heading, then a thank-you line under it.',
      appProject: {
        files: filesAt(STEPS, STEPS.length),
        check: CHECK,
        editable: 'open',
        maxFiles: 1,
        tour: { steps: STEPS, leaveAt: { file: FILE, line: '</h1>' } },
      },
      celebration: {
        badge: 'Your first elements',
        headline: 'You wrote real HTML.',
        subline:
          'A tag is a word in < >.\nAn element is an opening tag, content, and a closing tag.\nh1 is the heading and p is a paragraph.',
        cta: 'Next up',
      },
    },
  ],
};
