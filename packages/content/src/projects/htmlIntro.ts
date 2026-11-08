import type { ModuleTopic, TourStep } from '../types';
import { filesAt } from './tourFiles';

export const HTML_INTRO_TOPIC_ID = 'html-intro';

const HEADING = `<h1>
  Order confirmed
</h1>
`;
const BOX_OPEN = `<div>
`;
const BOX_CLOSE = `</div>
`;
const STORE = `  <p>NILAYA</p>
`;
const SHOE = `  <p>Kora Running Shoes · size 8</p>
`;
const PRICE = `  <p>Price: <span id="price">$24.99</span></p>
`;
const BUTTON = `  <button id="track">Track my order</button>
`;

const INTRO: TourStep[] = [
  {
    id: 'hi-welcome',
    chapter: 'What is HTML?',
    at: { region: 'browser' },
    say: 'Today we build our first web page.',
    voice:
      "Hi! Today we will build a web page. From zero. You don't need to know anything. Just follow along.",
  },
  {
    id: 'hi-file',
    create: { file: 'index.html', language: 'html' },
    at: { file: 'index.html' },
    say: 'A page starts with a file.',
    voice:
      'First, we make a file. Its name is index dot H T M L. This is where we write what the page shows.',
  },
  {
    id: 'hi-tag',
    type: { file: 'index.html', code: HEADING },
    at: { file: 'index.html', lineNo: 1 },
    cues: [
      { word: 'opening', at: { file: 'index.html', lineNo: 1 } },
      { word: 'middle', at: { file: 'index.html', lineNo: 2 } },
      { word: 'closing', at: { file: 'index.html', lineNo: 3 } },
    ],
    say: 'Tags come in pairs: one starts, one ends.',
    voice:
      'Look at this. This is the opening tag. It starts a heading. In the middle is our text. And this is the closing tag. It ends the heading.',
  },
  {
    id: 'hi-preview',
    at: { app: 'h1' },
    say: 'The page shows the text, not the tags.',
    voice:
      "Now look at the browser. You can't see the tags. You only see the text inside. The tags just tell the browser: this is a heading.",
  },
  {
    id: 'hi-turn',
    at: { file: 'index.html', lineNo: 2 },
    say: 'Your turn. Change the heading text.',
    voice:
      'Your turn. Change the text between the two tags. Write anything, even your name. The page will change right away.',
    await: {
      editText: { file: 'index.html', selector: 'h1', original: 'Order confirmed' },
      nudge: {
        say: 'Change only the text in the middle. Leave the tags.',
        voice: "No problem. Click on the middle line and change the words. Don't touch the tags.",
      },
      success: {
        say: 'Great! You wrote your first HTML.',
        voice:
          'Great! See that? You wrote HTML yourself, and the page changed. That is your first step.',
        at: { app: 'h1' },
      },
    },
  },
  {
    id: 'bc-intro',
    chapter: 'Building the card',
    at: { region: 'editor' },
    say: "Now let's build the full order card.",
    voice: "Now let's build the whole order card. One tag at a time. Each tag has one job.",
  },
  {
    id: 'bc-box-open',
    type: { file: 'index.html', code: BOX_OPEN },
    at: { file: 'index.html', line: '<div>' },
    say: 'A div is a box. It holds other things.',
    voice: 'First, a box. Its name is div. We will put everything else inside it.',
  },
  {
    id: 'bc-box-close',
    type: { file: 'index.html', code: BOX_CLOSE },
    at: { file: 'index.html', line: '</div>' },
    say: 'The box has a closing tag too.',
    voice: 'The box also has a closing tag. Anything between these two tags is inside the box.',
  },
  {
    id: 'bc-p',
    type: { file: 'index.html', code: STORE, before: '</div>' },
    at: { file: 'index.html', line: 'NILAYA' },
    cues: [{ word: 'preview', at: { app: 'p' } }],
    say: 'p means paragraph. It is a line of text.',
    voice:
      'Now the p tag. P means paragraph. We use it for a short line of text. This is the store name. Now you can see it in the preview.',
  },
  {
    id: 'bc-name',
    type: { file: 'index.html', code: SHOE, before: '</div>' },
    at: { file: 'index.html', line: 'Kora' },
    say: 'Same p tag. This is the shoe name.',
    voice: 'Same p tag, new text. This is the name of our shoe.',
  },
  {
    id: 'bc-span',
    type: { file: 'index.html', code: PRICE, before: '</div>' },
    at: { file: 'index.html', line: '<span' },
    say: 'A span is a small piece inside a line.',
    voice:
      'Now a span. It marks a small piece inside a line. Here, it holds the price. The id is a name for it. JavaScript will find it later.',
  },
  {
    id: 'bc-turn',
    at: { file: 'index.html', line: '<span' },
    say: 'Your turn. Change the price.',
    voice: 'Your turn. Change the price inside the span. Type any number you like.',
    await: {
      editText: { file: 'index.html', selector: '#price', original: '$24.99' },
      nudge: {
        say: 'Change the $24.99 between the span tags.',
        voice:
          'Look closely. The price is written between the span tags. Change it, and watch the preview.',
      },
      success: {
        say: 'Nice! The price changed.',
        voice: 'Nice! See, the price changed right away. This card is yours now.',
        at: { app: '#price' },
      },
    },
  },
  {
    id: 'rp-button',
    chapter: "It's a real page",
    type: { file: 'index.html', code: BUTTON, before: '</div>' },
    at: { file: 'index.html', line: '<button' },
    cues: [{ word: 'real button', at: { app: '#track' } }],
    say: 'A button is something you can press.',
    voice:
      'One last tag. A button. You press it. And look, a real button just appeared in the preview.',
  },
  {
    id: 'rp-trio',
    at: { region: 'browser' },
    say: 'HTML is structure. CSS is style. JS makes it work.',
    voice:
      'Remember this. HTML builds the structure of the page. C S S makes it look good. And JavaScript makes it work. Right now, we only have the structure.',
  },
  {
    id: 'rp-turn',
    at: { app: '#track' },
    say: "Press the button. Nothing will happen, and that's normal.",
    voice:
      "Now press the button. But I'll tell you first. Nothing will happen. This is not a bug. Making it work is JavaScript's job, and we will learn that later.",
    await: {
      tapApp: 'track',
      nudge: {
        say: 'Press the button in the preview on the right.',
        voice: 'Take your time. In the preview on the right, press the Track my order button.',
      },
      success: {
        say: "See? Nothing happened, and that's fine.",
        voice:
          "See? Nothing happened, and that's totally fine. The button is built. Next, we make the page look good with C S S. JavaScript comes later.",
        at: { app: '#track' },
      },
    },
  },
];

const KEEP_CHECK = 'Nothing that was on the page is missing';

const CHECK = `const card = document.querySelector("body > div");
const text = (el) => ((el && el.textContent) || "").trim();
const lines = [...document.querySelectorAll("p")];
const delivery = lines.find((p) => /delivery/i.test(text(p)));
const blank = lines.some((p) => !text(p));
return [
  { label: "The page has a Delivery line",
    pass: !!delivery,
    detail: blank ? "There's a line with no text in it." : "There's no Delivery line on the page yet." },
  { label: "The Delivery line says $99",
    pass: !!delivery && text(delivery).includes("$99"),
    detail: "The Delivery line doesn't show the $99." },
  { label: "The Delivery line is inside the card",
    pass: !!delivery && !!card && card.contains(delivery),
    detail: "The Delivery line is outside the card." },
  { label: "${KEEP_CHECK}",
    pass: !!document.querySelector("h1") && !!card && !!card.querySelector("#price") &&
      !!card.querySelector("#track") &&
      [...card.querySelectorAll("p")].filter((p) => p !== delivery).length >= 3,
    detail: "Part of the page that was there before isn't showing anymore." },
];
`;

const TASK = 'Add a line to the card that says Delivery: $99.';

export const htmlIntro: ModuleTopic = {
  id: HTML_INTRO_TOPIC_ID,
  title: 'Your first web page',
  exercises: [
    {
      id: 'html-intro-1',
      task: TASK,
      checklist: [
        'The page has a Delivery line',
        'The Delivery line says $99',
        KEEP_CHECK,
        'The Delivery line is inside the card',
      ],
      appProject: {
        files: filesAt(INTRO, INTRO.length),
        check: CHECK,
        editable: 'open',
        maxFiles: 3,
        sourceHints: {
          kind: 'add-html-line',
          file: 'index.html',
          tag: 'p',
          container: 'div',
          text: 'Delivery',
          line: 'Delivery: $99',
        },
        keep: {
          check: KEEP_CHECK,
          files: {
            'index.html': {
              called: 'card',
              added: ['Delivery'],
              // Marked by tag, id, or text the tour never asks the learner to change. A reworded line still counts as kept.
              lines: [
                { name: 'the heading', mark: '<h1', line: HEADING },
                { name: "the card's opening <div>", mark: '<div', line: BOX_OPEN },
                { name: 'the store name', mark: 'NILAYA', line: STORE },
                { name: 'the shoe', mark: 'Kora', line: SHOE },
                { name: 'the price', mark: 'id="price"', line: PRICE },
                { name: 'the button', mark: 'id="track"', line: BUTTON },
                { name: "the card's closing </div>", mark: '</div>', line: BOX_CLOSE },
              ],
            },
          },
        },
        goals: [
          {
            label: TASK,
            detail: 'One more line in the card, like the others.',
            showMe: [
              { point: 'body > div', say: 'Add one more line to this card: Delivery, $99.' },
            ],
          },
        ],
        tour: {
          steps: INTRO,
          leaveAt: { file: 'index.html', line: '</div>' },
        },
      },
      celebration: {
        badge: 'Your first HTML',
        headline: 'You added a line to the card.',
        subline:
          'A tag opens, your text goes inside, and a closing tag ends it. Put it between the card’s own tags, and it is part of the card.',
        teaser: 'Next: make the card look good with CSS.',
        cta: 'Next up',
      },
    },
  ],
};
