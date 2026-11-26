import { CAPSTONE_1_TOPIC_ID } from '../../routes';
import type { ModuleTopic, TourStep } from '../../../types';
import { filesAt } from '../../tourFiles';

// The page is built a goal at a time. The opening tour types only the score.
// When a goal passes, the coach types the next goal's HTML and CSS (`bring`),
// and the learner writes the JavaScript. The starter and the demo page are
// these same chunks replayed (`filesAt`), so nothing is written twice.
const HTML_HEAD = `<!DOCTYPE html>
<html>
  <head>
    <title>Your result · QuizMe</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
`;
const HTML_TITLE = `    <div class="result">
      <p class="result__quiz">DBMS Unit 3</p>
      <h1 class="result__title">Your score</h1>
`;
const HTML_ITEM = `
      <div class="player">
        <div class="player__avatar">
          <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%230a0a0a'/%3E%3Ctext x='20' y='27' font-size='18' font-weight='700' text-anchor='middle' fill='white' font-family='Arial'%3EA%3C/text%3E%3C/svg%3E" alt="Aman's avatar" class="player__img" />
        </div>
        <div>
          <p class="player__name">Aman · challenged by Riya</p>
          <p class="player__score">
            <span id="score">—</span>
          </p>
        </div>
      </div>
    </div>
  </body>
</html>
`;
// Anchors for later chunks. Each chunk starts with its own line break and ends
// without one, and is typed just ahead of the anchor's line break. The card's
// closing tag is the only line with exactly four spaces before </div>.
const PRICE_END = '\n          </p>';
const CARD_END = '\n    </div>\n';
const HTML_OUT_OF = `
            <span class="player__total" id="total"></span>
            <span class="player__percent" id="percent"></span>`;
const HTML_ROWS = `

      <div class="row"><span>Wrong answers</span><span id="wrong">—</span></div>
      <div class="row"><span>Marks for right answers</span><span id="gained">—</span></div>`;
const HTML_MARKS = `
      <div class="row"><span>Marks lost to wrong answers</span><span id="lost">—</span></div>
      <div class="row row--total"><span>Final marks</span><span id="marks">—</span></div>`;
const HTML_CUTOFF = `

      <p class="note note--good" id="cleared" hidden>You cleared the 60% cutoff.</p>`;
const HTML_NUDGE = `
      <p class="note note--push" id="nudge" hidden>Only <b id="behind"></b> behind the top score. Play again?</p>`;
// Typed in just ahead of "</body>", which already sits two spaces in: the tag
// brings its own indent, and hands the same two spaces back to </body>.
const SCRIPT_TAG = `  <script src="script.js"></script>
  `;

const CSS_ROOT = `:root {
  --surface: #ffffff;
  --border: #e5e5e5;
  --text: #0a0a0a;
  --muted: #737373;
  --accent: #ff5a1f;
}

body {
  margin: 0;
  padding: 22px;
  background: #f4f4f2;
  color: var(--text);
  font-family: system-ui, -apple-system, sans-serif;
}
`;
const CSS_CARD = `
.result {
  max-width: 400px;
  margin: 0 auto;
  padding: 22px;
  background: var(--surface);
  border-radius: 24px;
  box-shadow: 0 0 0 1px rgba(0,0,0,0.04), 0 16px 40px rgba(0,0,0,0.06);
}

.result__quiz { margin: 0; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
.result__title { margin: 4px 0 14px; font-size: 24px; letter-spacing: -0.03em; color: var(--text); }

.player { display: flex; gap: 14px; align-items: center; padding: 14px 0; border-top: 1px solid var(--border); }
.player__avatar { width: 44px; height: 44px; border-radius: 50%; overflow: hidden; flex-shrink: 0; }
.player__img { width: 44px; height: 44px; }
.player__name { margin: 0 0 2px; font-weight: 600; font-size: 14px; color: var(--text); }
.player__score { margin: 0; display: flex; gap: 8px; align-items: baseline; font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums; }
`;
const CSS_BILL = `.player__total { font-size: 16px; color: var(--muted); }
.player__percent { font-size: 13px; font-weight: 600; color: var(--accent); }

.row { display: flex; justify-content: space-between; padding: 9px 0; font-size: 14px; border-top: 1px solid var(--border); font-variant-numeric: tabular-nums; }
.row span:first-child { color: var(--muted); }
`;
const CSS_PAY = `.row--total { font-size: 17px; font-weight: 700; border-top: 2px solid var(--text); margin-top: 2px; }
.row--total span:last-child { color: var(--text); }
`;
const CSS_CUTOFF = `
.note { margin: 12px 0 0; padding: 9px 11px; border-radius: 6px; font-size: 12.5px; font-weight: 500; }
.note--good { color: #166534; background: #ecfdf3; border: 1px solid #bbf7d0; }
`;
const CSS_NUDGE = `.note--push { color: #9a3412; background: #fff7ed; border: 1px solid #fed7aa; }
`;

const RESULT_SCRIPT = [
  `
// ── The score ─────────────────────────────

`,
  `
// ── The marks ─────────────────────────────


// ── The rules ─────────────────────────────


// ── Onto the page ─────────────────────────
`,
];

interface Piece {
  file: 'index.html' | 'styles.css';
  code: string;
  before?: string;
  line: string;
  say: string;
}

function bring(
  id: string,
  praise: { at: string; say: string },
  pieces: Piece[],
  scriptLine: string,
): TourStep[] {
  return [
    { id: `${id}-praise`, at: { app: praise.at }, say: praise.say, voice: praise.say },
    ...pieces.map((piece, i): TourStep => ({
      id: `${id}-${i}`,
      open: piece.file,
      type: { file: piece.file, code: piece.code, before: piece.before, fast: true },
      at: { file: piece.file, line: piece.line },
      say: piece.say,
      voice: piece.say,
    })),
    {
      id: `${id}-handoff`,
      open: 'script.js',
      at: { file: 'script.js', line: scriptLine },
      say: 'The JavaScript is yours. Here is what this part should show.',
      voice: 'The JavaScript is yours. Here is what this part should show.',
    },
  ];
}

const OPENING: TourStep[] = [
  {
    id: 'capstone1-welcome',
    chapter: 'Tour',
    at: { region: 'browser' },
    say: "You've seen the finished app. Let's build its result card.",
    voice:
      "Okay! You've just seen the finished app. Now let's build one piece of it, together: the result card a friend sees after playing. I'll make the page... and you'll work out the numbers.",
  },
  {
    id: 'capstone1-files',
    at: { region: 'explorer' },
    say: 'Your files live here.',
    voice: 'On the left are your files. Right now, the project is empty.',
  },
  {
    id: 'capstone1-editor',
    at: { region: 'editor' },
    say: 'You write code here.',
    voice: "The middle is the editor. It's where code gets written.",
  },
  {
    id: 'capstone1-browser',
    at: { region: 'browser' },
    say: 'Your page shows up here.',
    voice: 'And on the right, a browser. Whatever the files say, it shows.',
  },
  {
    id: 'capstone1-task-page',
    at: { region: 'task' },
    say: 'Tap Task to see the goal, on the page.',
    voice:
      "If you forget what you're building, tap Task, up here. I'll show you the goal, right on the page.",
  },
  {
    id: 'capstone1-html-create',
    chapter: 'HTML',
    create: { file: 'index.html', language: 'html' },
    at: { file: 'index.html' },
    say: "HTML says what's on the page.",
    voice: "First file. Index dot H T M L. H T M L says what's on the page.",
  },
  {
    id: 'capstone1-html-head',
    type: { file: 'index.html', code: HTML_HEAD, fast: true },
    at: { file: 'index.html', line: '<head>' },
    cues: [{ word: 'still blank', at: { region: 'browser' }, say: 'Nothing shows yet.' }],
    say: 'This part sets up the page.',
    voice:
      "This top part is setup. The page's title, and a link to the styles. None of it shows on the page... still blank.",
  },
  {
    id: 'capstone1-html-title',
    type: { file: 'index.html', code: HTML_TITLE },
    at: { file: 'index.html', line: '<h1' },
    cues: [{ word: 'there it is', at: { app: '.result__title' }, say: 'There it is!' }],
    say: '<h1> is a tag: a big heading.',
    voice:
      "See these angle brackets? That's called a tag. H one is a big heading. The text between the tags shows on the page... and there it is!",
  },
  {
    id: 'capstone1-html-id',
    type: { file: 'index.html', code: HTML_ITEM },
    at: { file: 'index.html', line: 'id="score"' },
    say: 'An id names an element, so JavaScript can find it.',
    voice:
      "Now look at this. I-D equals score. An id gives an element a name... and that's how your JavaScript will find it. It's empty for now.",
  },
  {
    id: 'capstone1-html-plain',
    at: { region: 'browser' },
    say: "It's all there. But plain.",
    voice: "So... it's all there. But, uh, it looks pretty plain. Time for C S S.",
  },
  {
    id: 'capstone1-css-create',
    chapter: 'CSS',
    create: { file: 'styles.css', language: 'css' },
    at: { file: 'styles.css' },
    say: 'CSS says how it looks.',
    voice: 'New file. Styles dot C S S. C S S says how things look.',
  },
  {
    id: 'capstone1-css-body',
    type: { file: 'styles.css', code: CSS_ROOT },
    at: { file: 'styles.css', line: 'body {' },
    cues: [
      {
        word: 'watch the page',
        at: { region: 'browser' },
        say: 'The whole page changed!',
      },
    ],
    say: 'A rule: pick something, then style it.',
    voice:
      "This is a rule. You pick something, here it's the body, the whole page, and then say how it should look. Now, watch the page.",
  },
  {
    id: 'capstone1-css-card',
    type: { file: 'styles.css', code: CSS_CARD, fast: true },
    at: { app: '.result' },
    say: 'Now the card and the player line.',
    voice: 'Now the card, and the player line.',
  },
  {
    id: 'capstone1-js-create',
    chapter: 'Your file',
    create: { file: 'script.js', language: 'javascript' },
    at: { file: 'script.js' },
    say: 'script.js is yours. All the JavaScript goes here.',
    voice:
      "Now, the file that's yours. Script dot J S. Every line of JavaScript on this page... you'll write.",
  },
  {
    id: 'capstone1-js-link',
    open: 'index.html',
    type: { file: 'index.html', code: SCRIPT_TAG, before: '</body>' },
    at: { file: 'index.html', line: 'script.js' },
    say: 'This line makes the page run script.js.',
    voice:
      "But the page doesn't know about it yet. This one line, a script tag, tells the page to run script dot J S.",
  },
  {
    id: 'capstone1-js-score',
    open: 'script.js',
    type: { file: 'script.js', code: RESULT_SCRIPT[0], fast: true },
    at: { file: 'script.js', line: 'The score' },
    say: 'Facts about this player go under this heading, starting with the score.',
    voice:
      'Next section: the score. Facts about this player go here. You will start with how many answers they got right.',
  },
  {
    id: 'capstone1-js-scaffold',
    type: { file: 'script.js', code: RESULT_SCRIPT[1], fast: true },
    at: { file: 'script.js', line: 'Onto the page' },
    say: 'The file follows a plan, top to bottom.',
    voice:
      'The rest of the file is a plan, top to bottom. The marks, the rules... and then, onto the page.',
  },
  {
    id: 'capstone1-recap',
    open: 'script.js',
    at: { file: 'script.js', line: 'The score' },
    say: 'Your turn: store 7 in a variable, and show it as the score.',
    voice:
      "Quick recap. H T M L is what's on the page. C S S is how it looks. Script dot J S is yours. Start under the score: Aman got seven right. Store seven in a variable, and show that number as the score. Open Task if you need the goal. Let's go!",
  },
];

const BRING_OUT_OF = bring(
  'capstone1-g2',
  {
    at: '#score',
    say: 'Nice, the score is showing. Next: out of how many, the percentage, the wrong answers, and the marks for the right ones.',
  },
  [
    {
      file: 'index.html',
      code: HTML_OUT_OF,
      before: PRICE_END,
      line: 'id="percent"',
      say: 'Out of how many, and the percentage, go beside the score.',
    },
    {
      file: 'index.html',
      code: HTML_ROWS,
      before: CARD_END,
      line: 'id="gained"',
      say: 'The wrong answers and the marks get their own rows.',
    },
    {
      file: 'styles.css',
      code: CSS_BILL,
      line: '.player__percent',
      say: 'And this is how they look.',
    },
  ],
  'The score',
);
const BRING_MARKS = bring(
  'capstone1-g3',
  { at: '#gained', say: "That's on the page. Next: negative marking, and the final marks." },
  [
    {
      file: 'index.html',
      code: HTML_MARKS,
      before: CARD_END,
      line: 'id="marks"',
      say: 'Marks lost, and the final marks.',
    },
    {
      file: 'styles.css',
      code: CSS_PAY,
      line: '.row--total',
      say: 'The final marks are the line that stands out.',
    },
  ],
  'The marks',
);
const BRING_CUTOFF = bring(
  'capstone1-g4',
  {
    at: '#marks',
    say: 'The marks add up. Next: a cutoff badge, but only when the score is high enough.',
  },
  [
    {
      file: 'index.html',
      code: HTML_CUTOFF,
      before: CARD_END,
      line: 'id="cleared"',
      say: 'This line starts hidden. Your code decides when it shows.',
    },
    {
      file: 'styles.css',
      code: CSS_CUTOFF,
      line: '.note--good',
      say: 'A calm green, for when it shows.',
    },
  ],
  'The rules',
);
const BRING_NUDGE = bring(
  'capstone1-g5',
  {
    at: '#cleared',
    say: 'The cutoff badge is in. Last one: a nudge when they are close to the top.',
  },
  [
    {
      file: 'index.html',
      code: HTML_NUDGE,
      before: CARD_END,
      line: 'id="nudge"',
      say: 'This one starts hidden too.',
    },
    {
      file: 'styles.css',
      code: CSS_NUDGE,
      line: '.note--push',
      say: 'A warm colour, to push them to play again.',
    },
  ],
  'The rules',
);

const STARTER = filesAt(OPENING, OPENING.length).map((file) => ({
  ...file,
  readOnly: file.language !== 'javascript',
}));
const DEMO_PAGE = [BRING_OUT_OF, BRING_MARKS, BRING_CUTOFF, BRING_NUDGE].reduce(
  (files, steps) => filesAt(steps, steps.length, files),
  filesAt(OPENING, OPENING.length),
);
const demoFile = (name: string) => DEMO_PAGE.find((file) => file.name === name)?.content ?? '';

export const capstone1ResultCard: ModuleTopic = {
  id: CAPSTONE_1_TOPIC_ID,
  title: 'Capstone 1: The QuizMe result card',
  exercises: [
    {
      id: 'capstone-1-result-card-1',
      task: "Make QuizMe's result card show the right numbers: work out every value in your script.js and put it on the page.",
      appProject: {
        files: STARTER,
        editable: 'open',
        maxFiles: 6,
        site: { title: 'localhost', url: 'localhost:5173/quiz/abc123/result' },
        pageSpots: {
          score: 'the score (right answers)',
          total: 'how many questions it was out of',
          percent: 'the percentage',
          wrong: 'the Wrong answers row',
          gained: 'the Marks for right answers row',
          lost: 'the Marks lost row',
          marks: 'the Final marks row',
          cleared: 'the cutoff badge (hidden at first)',
          nudge: 'the play-again nudge (hidden at first)',
          behind: 'how far behind the top score, inside the nudge',
        },
        showBlank: [
          { selector: '#score', text: '—' },
          { selector: '#total', text: '' },
          { selector: '#percent', text: '' },
          { selector: '#wrong', text: '—' },
          { selector: '#gained', text: '—' },
          { selector: '#lost', text: '—' },
          { selector: '#marks', text: '—' },
          { selector: '#cleared', hidden: true },
          { selector: '#nudge', hidden: true },
          { selector: '#behind', text: '' },
        ],
        goals: [
          {
            label: 'The score shows',
            marker: 'id="score"',
            detail:
              'Aman got 7 answers right. Show that as the score. Keep it in a variable called correct.',
            showMe: [
              {
                point: '#score',
                say: 'Aman got seven right. Keep it in a variable called correct.',
                set: [{ selector: '#score', text: '7' }],
              },
            ],
          },
          {
            label: 'Out of how many, the percentage, the wrong answers and the marks show',
            marker: 'id="gained"',
            bringIn: BRING_OUT_OF,
            detail:
              'The quiz had 10 questions: show it with / in front (/10). The percentage is the right answers out of the questions, with % after it. Wrong answers are the questions minus the right ones. Each right answer is worth 4 marks. Keep the 10 in total and the 4 in marksPerRight.',
            showMe: [
              {
                point: '#total',
                say: 'Out of ten questions, with a slash in front. Keep the ten in total.',
                set: [{ selector: '#total', text: '/10' }],
              },
              {
                point: '#percent',
                say: 'Seven out of ten is seventy percent, with the percent sign after it.',
                set: [{ selector: '#percent', text: '70%' }],
              },
              {
                point: '#wrong',
                say: 'Ten questions, seven right, so three wrong.',
                set: [{ selector: '#wrong', text: '3' }],
              },
              {
                point: '#gained',
                say: 'Each right answer is worth four marks. Keep the four in marksPerRight. Seven times four is twenty eight.',
                set: [{ selector: '#gained', text: '28' }],
              },
            ],
          },
          {
            label: 'The marks lost and the final marks show, and add up',
            marker: 'id="marks"',
            bringIn: BRING_MARKS,
            detail:
              'Negative marking: each wrong answer loses 1 mark. The final marks are the marks for right answers minus the marks lost. Keep the 1 in a variable called negativeMarks.',
            showMe: [
              {
                point: '#lost',
                say: 'Each wrong answer loses one mark. Keep the one in negativeMarks. Three wrong, so three marks lost.',
                set: [{ selector: '#lost', text: '3' }],
              },
              {
                point: '#marks',
                say: 'The final marks are twenty eight minus three. Twenty five.',
                set: [{ selector: '#marks', text: '25' }],
              },
            ],
          },
          {
            label: 'The cutoff badge shows only when it should',
            marker: 'id="cleared"',
            bringIn: BRING_CUTOFF,
            detail: 'The badge shows when the percentage is 60 or more.',
            showMe: [
              {
                point: '#cleared',
                say: 'Seventy percent is sixty or more, so the badge shows.',
                set: [{ selector: '#cleared', hidden: false }],
              },
            ],
          },
          {
            label: 'The nudge shows only when the player is close to the top',
            marker: 'id="nudge"',
            bringIn: BRING_NUDGE,
            detail:
              'The top score on this quiz is 9, kept in a variable called topScore. Show the nudge only when the player is one to three answers behind it, and show how many.',
            showMe: [
              {
                point: '#nudge',
                say: 'The top score is nine, in topScore. Aman has seven: two behind. That is between one and three, so the nudge shows, with how many.',
                set: [
                  { selector: '#nudge', hidden: false },
                  { selector: '#behind', text: '2' },
                ],
              },
            ],
          },
        ],
        check: `const text = (sel) => ((document.querySelector(sel) || {}).textContent || "").trim();
const num = (sel) => { const d = text(sel).replace(/[^0-9.-]/g, ""); return d ? Number(d) : NaN; };
const shown = (sel) => { const el = document.querySelector(sel); return !!el && !el.hidden; };
const hint = "Look at where this number comes from in script.js. It should be worked out from your variables, so the page still works for a different player.";
const o = __order;
const percent = o.correct * 100 / o.total;
const wrong = o.total - o.correct;
const gained = o.correct * o.marksPerRight;
const lost = wrong * o.negativeMarks;
const behind = o.topScore - o.correct;
const close = behind >= 1 && behind <= 3;
return [
  { label: "The score shows",
    pass: num("#score") === o.correct,
    detail: "The score isn't showing the right number.",
    hint },
  { label: "Out of how many, the percentage, the wrong answers and the marks show",
    pass: num("#score") === o.correct && num("#total") === o.total && text("#total").startsWith("/") && num("#percent") === percent && text("#percent").endsWith("%") && num("#wrong") === wrong && num("#gained") === gained,
    detail: "Out of how many, the percentage, the wrong answers, or the marks for right answers isn't right, or the / or % is missing.",
    hint },
  { label: "The marks lost and the final marks show, and add up",
    pass: num("#lost") === lost && num("#marks") === gained - lost,
    detail: "The marks lost or the final marks don't add up.",
    hint },
  { label: "The cutoff badge shows only when it should",
    pass: shown("#cleared") === (percent >= 60),
    detail: "The cutoff badge shows when it shouldn't, or hides when it should show.",
    hint },
  { label: "The nudge shows only when the player is close to the top",
    pass: shown("#nudge") === close && (!close || num("#behind") === behind),
    detail: "The nudge shows at the wrong time, or shows the wrong number.",
    hint },
];
`,
        // The first run is the player the task describes; the rest sit either side of each rule: the cutoff at
        // 59% and exactly 60%, the nudge at 0, 1, 3 and 4 behind. Every percentage is a whole number however
        // it is worked out (7 / 10 * 100 and 7 * 100 / 10 both give 70).
        orders: {
          file: 'script.js',
          list: [
            { correct: 7, total: 10, marksPerRight: 4, negativeMarks: 1, topScore: 9 },
            { correct: 6, total: 10, marksPerRight: 3, negativeMarks: 1, topScore: 9 },
            { correct: 59, total: 100, marksPerRight: 4, negativeMarks: 1, topScore: 63 },
            { correct: 9, total: 10, marksPerRight: 4, negativeMarks: 2, topScore: 9 },
            { correct: 12, total: 20, marksPerRight: 4, negativeMarks: 1, topScore: 13 },
          ],
          label: 'QuizMe can try your page with other scores',
          missing:
            'Keep the player’s facts (the right answers, the number of questions, the marks per right answer, the negative marks, the top score) in variables at the top of script.js, each as a plain number, so QuizMe can try your page with other players.',
        },
        tour: {
          steps: OPENING,
          leaveAt: { file: 'script.js', line: 'The score' },
        },
      },
      demoApp: {
        files: [
          { name: 'index.html', language: 'html', content: demoFile('index.html') },
          { name: 'styles.css', language: 'css', content: demoFile('styles.css') },
          {
            name: 'script.js',
            language: 'javascript',
            content: `const correct = 7;
const total = 10;
const marksPerRight = 4;
const negativeMarks = 1;
const topScore = 9;

const percent = correct * 100 / total;
const wrong = total - correct;
const gained = correct * marksPerRight;
const lost = wrong * negativeMarks;
const marks = gained - lost;

const behind = topScore - correct;
const clearedCutoff = percent >= 60;
const isClose = behind >= 1 && behind <= 3;

document.querySelector("#score").textContent = correct;
document.querySelector("#total").textContent = "/" + total;
document.querySelector("#percent").textContent = percent + "%";
document.querySelector("#wrong").textContent = wrong;
document.querySelector("#gained").textContent = gained;
document.querySelector("#lost").textContent = lost;
document.querySelector("#marks").textContent = marks;
document.querySelector("#cleared").hidden = !clearedCutoff;
document.querySelector("#nudge").hidden = !isClose;
document.querySelector("#behind").textContent = behind;
`,
          },
        ],
      },
      celebration: {
        badge: 'Capstone 1 shipped',
        headline: 'You built a real result card.',
        subline:
          'The score, the percentage, the negative marking, the cutoff badge, the nudge: every one of them is JavaScript you wrote and can explain. Variables for the facts, operators for the sums and the rules, and one line per element to put it on the page.',
        teaser: 'Next: a result card that updates as the player answers each question.',
        cta: 'Next up',
      },
      theory: [
        {
          title: "What you're building",
          beats: [
            {
              kind: 'demo',
              headline: "What you're building",
              steps: [
                {
                  say: 'This is a QuizMe result card: what a friend sees after playing your quiz. Aman just played DBMS Unit 3.',
                  point: '.result__title',
                },
                {
                  say: 'His score, out of how many, and the percentage.',
                  point: '#score',
                },
                {
                  say: 'Wrong answers, and the marks, with negative marking, like a real exam.',
                  point: '#marks',
                },
                {
                  say: 'Seventy percent clears the cutoff, so the badge shows. And he is **2 behind** the top score, so the page nudges him to play again.',
                  point: '#nudge',
                },
                {
                  say: "That's what you'll build. I'll make the page. **All of its JavaScript is yours.**",
                  button: "Let's build it",
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
