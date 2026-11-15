import { INVOICE_TOPIC_ID } from './invoicePage';
import type { ModuleTopic, TourStep } from '../types';
import { filesAt } from './tourFiles';

// The page is built a goal at a time. The opening tour types only the rate.
// When a goal passes, the coach types the next goal's HTML and CSS (`bring`),
// and the learner writes the JavaScript. The starter and the demo page are
// these same chunks replayed (`filesAt`), so nothing is written twice.
const HTML_HEAD = `<!DOCTYPE html>
<html>
  <head>
    <title>Invoice INV-1042 · Ledgerline</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
`;
const HTML_TITLE = `    <div class="invoice">
      <p class="invoice__studio">MERCER STUDIO</p>
      <h1 class="invoice__title">Invoice INV-1042</h1>
`;
const HTML_ITEM = `
      <div class="item">
        <div class="item__shot">
          <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%230f766e'/%3E%3Ctext x='20' y='27' font-size='20' font-weight='700' text-anchor='middle' fill='white' font-family='Arial'%3EH%3C/text%3E%3C/svg%3E" alt="Halden Logistics logo" class="item__img" />
        </div>
        <div>
          <p class="item__name">Halden Logistics · Brand identity design</p>
          <p class="item__price">
            <span id="rate">—</span>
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
const HTML_SAVING = `
            <s id="standardRate"></s>
            <span class="item__saved" id="saved"></span>`;
const HTML_BILL = `

      <div class="row"><span>Hours</span><span id="hours">—</span></div>
      <div class="row"><span>Subtotal</span><span id="subtotal">—</span></div>`;
const HTML_PAY = `
      <div class="row"><span>Tax</span><span id="tax">—</span></div>
      <div class="row row--total"><span>Total due</span><span id="totalDue">—</span></div>`;
const HTML_DEPOSIT = `

      <p class="note note--good" id="deposit" hidden>A 50% deposit is accepted on this invoice.</p>`;
const HTML_OVERDUE = `
      <p class="note note--warn" id="overdue" hidden>Payment is <b id="daysLate"></b> days overdue. A late fee applies.</p>`;
// Typed in just ahead of "</body>", which already sits two spaces in: the tag
// brings its own indent, and hands the same two spaces back to </body>.
const SCRIPT_TAG = `  <script src="script.js"></script>
  `;

const CSS_ROOT = `:root {
  --surface: #ffffff;
  --border: #e2e8f0;
  --text: #0f172a;
  --muted: #64748b;
  --accent: #0f766e;
}

body {
  margin: 0;
  padding: 22px;
  background: #f1f5f9;
  color: var(--text);
  font-family: system-ui, -apple-system, sans-serif;
}
`;
const CSS_CARD = `
.invoice {
  max-width: 400px;
  margin: 0 auto;
  padding: 22px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(15,23,42,0.08);
}

.invoice__studio { margin: 0; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; color: var(--accent); }
.invoice__title { margin: 4px 0 14px; font-size: 20px; color: var(--text); }

.item { display: flex; gap: 14px; align-items: center; padding: 14px 0; border-top: 1px solid var(--border); }
.item__shot { width: 44px; height: 44px; border-radius: 6px; overflow: hidden; flex-shrink: 0; }
.item__img { width: 44px; height: 44px; }
.item__name { margin: 0 0 4px; font-weight: 600; font-size: 14px; color: var(--text); }
.item__price { margin: 0; display: flex; gap: 8px; align-items: baseline; font-variant-numeric: tabular-nums; }
`;
const CSS_BILL = `.item__price s { font-size: 12px; color: var(--muted); }
.item__saved { font-size: 12px; font-weight: 600; color: var(--accent); }

.row { display: flex; justify-content: space-between; padding: 9px 0; font-size: 14px; border-top: 1px solid var(--border); font-variant-numeric: tabular-nums; }
.row span:first-child { color: var(--muted); }
`;
const CSS_PAY = `.row--total { font-size: 17px; font-weight: 700; border-top: 2px solid var(--text); margin-top: 2px; }
.row--total span:last-child { color: var(--text); }
`;
const CSS_DEPOSIT = `
.note { margin: 12px 0 0; padding: 9px 11px; border-radius: 6px; font-size: 12.5px; font-weight: 500; }
.note--good { color: #115e59; background: #f0fdfa; border: 1px solid #99f6e4; }
`;
const CSS_OVERDUE = `.note--warn { color: #991b1b; background: #fef2f2; border: 1px solid #fecaca; }
`;

const INVOICE_SCRIPT = [
  `
// ── The rate ──────────────────────────────

`,
  `
// ── The bill ──────────────────────────────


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
    id: 'is-welcome',
    chapter: 'Tour',
    at: { region: 'browser' },
    say: "You've seen the finished invoice. Let's build it.",
    voice:
      "Okay! You've just seen the finished invoice. Now let's build it, together. I'll make the page... and you'll work out the numbers.",
  },
  {
    id: 'is-files',
    at: { region: 'explorer' },
    say: 'Your files live here.',
    voice: 'On the left are your files. Right now, the project is empty.',
  },
  {
    id: 'is-editor',
    at: { region: 'editor' },
    say: 'You write code here.',
    voice: "The middle is the editor. It's where code gets written.",
  },
  {
    id: 'is-browser',
    at: { region: 'browser' },
    say: 'Your page shows up here.',
    voice: 'And on the right, a browser. Whatever the files say, it shows.',
  },
  {
    id: 'is-task-page',
    at: { region: 'task' },
    say: 'Tap Task to see the goal, on the page.',
    voice:
      "If you forget what you're building, tap Task, up here. I'll show you the goal, right on the page.",
  },
  {
    id: 'is-html-create',
    chapter: 'HTML',
    create: { file: 'index.html', language: 'html' },
    at: { file: 'index.html' },
    say: "HTML says what's on the page.",
    voice: "First file. Index dot H T M L. H T M L says what's on the page.",
  },
  {
    id: 'is-html-head',
    type: { file: 'index.html', code: HTML_HEAD, fast: true },
    at: { file: 'index.html', line: '<head>' },
    cues: [{ word: 'still blank', at: { region: 'browser' }, say: 'Nothing shows yet.' }],
    say: 'This part sets up the page.',
    voice:
      "This top part is setup. The page's title, and a link to the styles. None of it shows on the page... still blank.",
  },
  {
    id: 'is-html-title',
    type: { file: 'index.html', code: HTML_TITLE },
    at: { file: 'index.html', line: '<h1' },
    cues: [{ word: 'there it is', at: { app: '.invoice__title' }, say: 'There it is!' }],
    say: '<h1> is a tag: a big heading.',
    voice:
      "See these angle brackets? That's called a tag. H one is a big heading. The text between the tags shows on the page... and there it is!",
  },
  {
    id: 'is-html-id',
    type: { file: 'index.html', code: HTML_ITEM },
    at: { file: 'index.html', line: 'id="rate"' },
    say: 'An id names an element, so JavaScript can find it.',
    voice:
      "Now look at this. I-D equals rate. An id gives an element a name... and that's how your JavaScript will find it. It's empty for now.",
  },
  {
    id: 'is-html-plain',
    at: { region: 'browser' },
    say: "It's all there. But plain.",
    voice: "So... it's all there. But, uh, it looks pretty plain. Time for C S S.",
  },
  {
    id: 'is-css-create',
    chapter: 'CSS',
    create: { file: 'styles.css', language: 'css' },
    at: { file: 'styles.css' },
    say: 'CSS says how it looks.',
    voice: 'New file. Styles dot C S S. C S S says how things look.',
  },
  {
    id: 'is-css-body',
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
    id: 'is-css-card',
    type: { file: 'styles.css', code: CSS_CARD, fast: true },
    at: { app: '.invoice' },
    say: 'Now the card and the client line.',
    voice: 'Now the card, and the client line.',
  },
  {
    id: 'is-js-create',
    chapter: 'Your file',
    create: { file: 'script.js', language: 'javascript' },
    at: { file: 'script.js' },
    say: 'script.js is yours. All the JavaScript goes here.',
    voice:
      "Now, the file that's yours. Script dot J S. Every line of JavaScript on this page... you'll write.",
  },
  {
    id: 'is-js-link',
    open: 'index.html',
    type: { file: 'index.html', code: SCRIPT_TAG, before: '</body>' },
    at: { file: 'index.html', line: 'script.js' },
    say: 'This line makes the page run script.js.',
    voice:
      "But the page doesn't know about it yet. This one line, a script tag, tells the page to run script dot J S.",
  },
  {
    id: 'is-js-rate',
    open: 'script.js',
    type: { file: 'script.js', code: INVOICE_SCRIPT[0], fast: true },
    at: { file: 'script.js', line: 'The rate' },
    say: 'Invoice facts go under this heading — starting with the rate.',
    voice:
      'Next section: the rate. Facts about the work billed go here. You will start with the hourly rate.',
  },
  {
    id: 'is-js-scaffold',
    type: { file: 'script.js', code: INVOICE_SCRIPT[1], fast: true },
    at: { file: 'script.js', line: 'Onto the page' },
    say: 'The file follows a plan, top to bottom.',
    voice:
      'The rest of the file is a plan, top to bottom. The bill, the rules... and then, onto the page.',
  },
  {
    id: 'is-recap',
    open: 'script.js',
    at: { file: 'script.js', line: 'The rate' },
    say: 'Your turn: store 95 in a variable, and show it as the rate.',
    voice:
      "Quick recap. H T M L is what's on the page. C S S is how it looks. Script dot J S is yours. Start under the rate: store ninety five in a variable, and show that number as the rate. Open Task if you need the goal. Let's go!",
  },
];

const BRING_SAVING_BILL = bring(
  'is-g2',
  {
    at: '#rate',
    say: 'Nice, the rate is showing. Next: the standard rate, the saving, the hours, and the subtotal.',
  },
  [
    {
      file: 'index.html',
      code: HTML_SAVING,
      before: PRICE_END,
      line: 'id="standardRate"',
      say: 'The standard rate and the saving go beside it.',
    },
    {
      file: 'index.html',
      code: HTML_BILL,
      before: CARD_END,
      line: 'id="subtotal"',
      say: 'Hours and the subtotal get their own rows.',
    },
    { file: 'styles.css', code: CSS_BILL, line: '.item__saved', say: 'And this is how they look.' },
  ],
  'The rate',
);
const BRING_PAY = bring(
  'is-g3',
  { at: '#subtotal', say: "That's on the page. Next: the tax, and the total due." },
  [
    {
      file: 'index.html',
      code: HTML_PAY,
      before: CARD_END,
      line: 'id="totalDue"',
      say: 'Tax, and the total due.',
    },
    {
      file: 'styles.css',
      code: CSS_PAY,
      line: '.row--total',
      say: 'The total is the line that stands out.',
    },
  ],
  'The bill',
);
const BRING_DEPOSIT = bring(
  'is-g4',
  {
    at: '#totalDue',
    say: 'The bill adds up. Next: a deposit offer, but only when the invoice is big enough.',
  },
  [
    {
      file: 'index.html',
      code: HTML_DEPOSIT,
      before: CARD_END,
      line: 'id="deposit"',
      say: 'This line starts hidden. Your code decides when it shows.',
    },
    {
      file: 'styles.css',
      code: CSS_DEPOSIT,
      line: '.note--good',
      say: 'A calm colour, for when it shows.',
    },
  ],
  'The rules',
);
const BRING_OVERDUE = bring(
  'is-g5',
  { at: '#deposit', say: 'The deposit offer is in. Last one: a notice when the invoice is late.' },
  [
    {
      file: 'index.html',
      code: HTML_OVERDUE,
      before: CARD_END,
      line: 'id="overdue"',
      say: 'This one starts hidden too.',
    },
    {
      file: 'styles.css',
      code: CSS_OVERDUE,
      line: '.note--warn',
      say: 'A warning colour, for when it shows.',
    },
  ],
  'The rules',
);

const STARTER = filesAt(OPENING, OPENING.length).map((file) => ({
  ...file,
  readOnly: file.language !== 'javascript',
}));
const DEMO_PAGE = [BRING_SAVING_BILL, BRING_PAY, BRING_DEPOSIT, BRING_OVERDUE].reduce(
  (files, steps) => filesAt(steps, steps.length, files),
  filesAt(OPENING, OPENING.length),
);
const demoFile = (name: string) => DEMO_PAGE.find((file) => file.name === name)?.content ?? '';

export const invoiceSummary: ModuleTopic = {
  id: INVOICE_TOPIC_ID,
  title: 'Build the Ledgerline invoice page',
  exercises: [
    {
      id: 'invoice-summary-1',
      task: "Make Ledgerline's invoice page show the right numbers: work out every value in your script.js and put it on the page.",
      appProject: {
        files: STARTER,
        editable: 'open',
        maxFiles: 6,
        site: { title: 'localhost', url: 'localhost:5173/invoices/1042' },
        pageSpots: {
          rate: 'the hourly rate',
          standardRate: 'the standard rate, crossed out',
          saved: 'how much the client saves per hour',
          hours: 'the Hours row',
          subtotal: 'the Subtotal row',
          tax: 'the Tax row',
          totalDue: 'the Total due row',
          deposit: 'the deposit offer (hidden at first)',
          overdue: 'the overdue notice (hidden at first)',
          daysLate: 'the number of days inside the overdue notice',
        },
        showBlank: [
          { selector: '#rate', text: '—' },
          { selector: '#standardRate', text: '' },
          { selector: '#saved', text: '' },
          { selector: '#hours', text: '—' },
          { selector: '#subtotal', text: '—' },
          { selector: '#tax', text: '—' },
          { selector: '#totalDue', text: '—' },
          { selector: '#deposit', hidden: true },
          { selector: '#overdue', hidden: true },
          { selector: '#daysLate', text: '' },
        ],
        goals: [
          {
            label: 'The hourly rate shows',
            marker: 'id="rate"',
            detail: 'The hourly rate shows on the invoice line. Keep it in a variable called rate.',
            showMe: [
              {
                point: '#rate',
                say: 'The hourly rate: ninety five dollars. Keep it in a variable called rate.',
                set: [{ selector: '#rate', text: '95' }],
              },
            ],
          },
          {
            label: 'The standard rate, the saving, the hours and the subtotal show',
            marker: 'id="subtotal"',
            bringIn: BRING_SAVING_BILL,
            detail:
              'The standard rate crossed out (120 an hour), the saving (the standard rate minus the rate), how many hours were worked (18), and the subtotal. Money amounts show with $ in front, including the rate. Keep the standard rate in standardRate and the hours in hours.',
            showMe: [
              {
                point: '#rate',
                say: 'The rate now has the dollar sign in front.',
                set: [{ selector: '#rate', text: '$95' }],
              },
              {
                point: '#standardRate',
                say: 'Beside it, the standard rate, crossed out. A hundred and twenty dollars. Keep it in standardRate.',
                set: [{ selector: '#standardRate', text: '$120' }],
              },
              {
                point: '#saved',
                say: 'The saving is the standard rate minus the rate. Twenty five dollars an hour.',
                set: [{ selector: '#saved', text: 'Save $25/hr' }],
              },
              {
                point: '#hours',
                say: 'Eighteen hours were worked. Keep that in hours.',
                set: [{ selector: '#hours', text: '18' }],
              },
              {
                point: '#subtotal',
                say: 'The subtotal is the rate times the hours. One thousand, seven hundred and ten dollars.',
                set: [{ selector: '#subtotal', text: '$1710' }],
              },
            ],
          },
          {
            label: 'The tax and the total due show, and add up',
            marker: 'id="totalDue"',
            bringIn: BRING_PAY,
            detail:
              'The tax is 10% of the subtotal, and the total due is the subtotal plus the tax. Both show with $ in front. Keep the tax percentage, 10, in a variable called taxPercent.',
            showMe: [
              {
                point: '#tax',
                say: 'Tax is ten percent of the subtotal. A hundred and seventy one dollars. Keep the ten in taxPercent.',
                set: [{ selector: '#tax', text: '$171' }],
              },
              {
                point: '#totalDue',
                say: 'The total due is the subtotal plus the tax. One thousand, eight hundred and eighty one.',
                set: [{ selector: '#totalDue', text: '$1881' }],
              },
            ],
          },
          {
            label: 'The deposit offer shows only when it should',
            marker: 'id="deposit"',
            bringIn: BRING_DEPOSIT,
            detail: 'A deposit is accepted on invoices where the total due is $1,500 or more.',
            showMe: [
              {
                point: '#deposit',
                say: 'The total due is over fifteen hundred dollars, so the deposit offer shows.',
                set: [{ selector: '#deposit', hidden: false }],
              },
            ],
          },
          {
            label: 'The overdue notice shows only when the invoice is late',
            marker: 'id="overdue"',
            bringIn: BRING_OVERDUE,
            detail:
              'This invoice is 12 days late, kept in a variable called daysLate. Show the notice only when it is one to thirty days late, and show how many days.',
            showMe: [
              {
                point: '#overdue',
                say: 'Twelve days late, in daysLate. That is within thirty days, so the notice shows, with how many days.',
                set: [
                  { selector: '#overdue', hidden: false },
                  { selector: '#daysLate', text: '12' },
                ],
              },
            ],
          },
        ],
        check: `const text = (sel) => ((document.querySelector(sel) || {}).textContent || "").trim();
const num = (sel) => { const d = text(sel).replace(/[^0-9.-]/g, ""); return d ? Number(d) : NaN; };
const shown = (sel) => { const el = document.querySelector(sel); return !!el && !el.hidden; };
const money = (sel) => text(sel).includes("$");
const hint = "Look at where this number comes from in script.js. It should be worked out from your variables, so the page still works for a different invoice.";
const o = __order;
const subtotal = o.rate * o.hours;
const tax = subtotal * o.taxPercent / 100;
const totalDue = subtotal + tax;
const late = o.daysLate > 0 && o.daysLate <= 30;
return [
  { label: "The hourly rate shows",
    pass: num("#rate") === o.rate,
    detail: "The hourly rate isn't showing the right number.",
    hint },
  { label: "The standard rate, the saving, the hours and the subtotal show",
    pass: num("#rate") === o.rate && money("#rate") && num("#standardRate") === o.standardRate && money("#standardRate") && num("#saved") === o.standardRate - o.rate && money("#saved") && num("#hours") === o.hours && num("#subtotal") === subtotal && money("#subtotal"),
    detail: "The standard rate, the saving, the hours, or the subtotal isn't right, or a money amount is missing $.",
    hint },
  { label: "The tax and the total due show, and add up",
    pass: num("#tax") === tax && money("#tax") && num("#totalDue") === totalDue && money("#totalDue"),
    detail: "The tax or the total due doesn't add up, or is missing $.",
    hint },
  { label: "The deposit offer shows only when it should",
    pass: shown("#deposit") === (totalDue >= 1500),
    detail: "The deposit offer shows when it shouldn't, or hides when it should show.",
    hint },
  { label: "The overdue notice shows only when the invoice is late",
    pass: shown("#overdue") === late && (!late || num("#daysLate") === o.daysLate),
    detail: "The overdue notice shows at the wrong time, or shows the wrong number of days.",
    hint },
];
`,
        // The first run is the invoice the task describes; the rest sit either side of each rule: the deposit at $1,485 and exactly $1,500, the overdue notice at 0, 1, 30 and 31 days late. Tax stays a whole number in every run.
        orders: {
          file: 'script.js',
          list: [
            { rate: 95, standardRate: 120, hours: 18, taxPercent: 10, daysLate: 12 },
            { rate: 100, standardRate: 130, hours: 15, taxPercent: 0, daysLate: 30 },
            { rate: 99, standardRate: 120, hours: 15, taxPercent: 0, daysLate: 31 },
            { rate: 60, standardRate: 80, hours: 20, taxPercent: 10, daysLate: 1 },
          ],
          missing:
            'Keep the invoice’s facts (the rate, the standard rate, the hours, the tax percentage, the days late) in variables at the top of script.js, each as a plain number, so Ledgerline can try your page with other invoices.',
        },
        tour: {
          steps: OPENING,
          leaveAt: { file: 'script.js', line: 'The rate' },
        },
      },
      demoApp: {
        files: [
          { name: 'index.html', language: 'html', content: demoFile('index.html') },
          { name: 'styles.css', language: 'css', content: demoFile('styles.css') },
          {
            name: 'script.js',
            language: 'javascript',
            content: `const rate = 95;
const standardRate = 120;
const hours = 18;
const taxPercent = 10;
const daysLate = 12;

const subtotal = rate * hours;
const tax = subtotal * taxPercent / 100;
const totalDue = subtotal + tax;

const offersDeposit = totalDue >= 1500;
const isOverdue = daysLate > 0 && daysLate <= 30;

document.querySelector("#rate").textContent = "$" + rate;
document.querySelector("#standardRate").textContent = "$" + standardRate;
document.querySelector("#saved").textContent = "Save $" + (standardRate - rate) + "/hr";
document.querySelector("#hours").textContent = hours;
document.querySelector("#subtotal").textContent = "$" + subtotal;
document.querySelector("#tax").textContent = "$" + tax;
document.querySelector("#totalDue").textContent = "$" + totalDue;
document.querySelector("#deposit").hidden = !offersDeposit;
document.querySelector("#overdue").hidden = !isOverdue;
document.querySelector("#daysLate").textContent = daysLate;
`,
          },
        ],
      },
      celebration: {
        badge: 'Project 1 shipped',
        headline: 'You built a real invoice.',
        subline:
          'The rate, the bill, the deposit offer, the overdue notice: every one of them is JavaScript you wrote and can explain. Variables for the facts, operators for the sums and the rules, and one line per element to put it on the page.',
        teaser: 'Next: an invoice that reacts when you add a line item.',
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
                  say: 'This is a Ledgerline invoice: what a client receives from a freelancer. Eighteen hours of brand identity design for Halden Logistics.',
                  point: '.invoice__title',
                },
                {
                  say: 'The hourly rate, and what the client saves on the standard rate.',
                  point: '#rate',
                },
                { say: 'The hours, the subtotal, the tax, and the total due.', point: '#totalDue' },
                {
                  say: 'The total is over $1,500, so a deposit is accepted. And the invoice is **12 days** late, so the page shows an overdue notice.',
                  point: '#overdue',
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
