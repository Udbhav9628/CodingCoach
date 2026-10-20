import type { ModuleTopic } from './types';

// Typed chunk by chunk in the intro. Joined (with the script tag the intro
// types in before </body>), they are the project's starting files.
const ORDER_HTML = [
  `<!DOCTYPE html>
<html>
  <head>
    <title>Order confirmed · Nilaya</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
`,
  `    <div class="order">
      <p class="order__store">NILAYA</p>
      <h1 class="order__title">Order confirmed</h1>
`,
  `
      <div class="item">
        <div class="item__shot">
          <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' rx='12' fill='%23f0f4ff'/%3E%3Cg transform='translate(6,22)'%3E%3Cellipse cx='34' cy='46' rx='32' ry='6' fill='%23dde3f5' opacity='.6'/%3E%3Cpath d='M4 38 C6 28 14 18 26 16 C32 15 38 18 44 16 C50 14 54 8 60 10 C65 12 68 20 65 28 C62 35 52 40 42 42 C32 44 8 44 4 38Z' fill='%234f6ef7'/%3E%3Cpath d='M2 42 C10 38 58 38 70 42 C73 43 72 50 68 51 C50 52 14 52 4 51 C0 50 0 43 2 42Z' fill='%23e2e8f0'/%3E%3Cpath d='M44 16 L50 30 M52 10 L58 24' stroke='white' stroke-width='2.5' stroke-linecap='round' opacity='.8'/%3E%3Cpath d='M18 38 Q30 32 44 42 L10 42Z' fill='white' opacity='.12'/%3E%3C/g%3E%3C/svg%3E" alt="Kora Running Shoes" class="item__img" />
        </div>
        <div>
          <p class="item__name">Kora Running Shoes · size 8</p>
          <p class="item__price">
            <span id="price">—</span>
            <s id="fullPrice"></s>
            <span class="item__saved" id="saved"></span>
          </p>
        </div>
      </div>
`,
  `
      <div class="row"><span>Pairs</span><span id="pairs">—</span></div>
      <div class="row"><span>Subtotal</span><span id="subtotal">—</span></div>
      <div class="row"><span>Delivery</span><span id="delivery">—</span></div>
      <div class="row row--total"><span>You pay</span><span id="toPay">—</span></div>
`,
  `
      <p class="note note--good" id="returns" hidden>✓ Free returns on this order</p>
      <p class="note note--warn" id="stock" hidden>Only <b id="stockLeft"></b> pairs left in size 8. Tell a friend soon!</p>
    </div>
  </body>
</html>
`,
];
// Typed in just ahead of "</body>", which already sits two spaces in: the tag
// brings its own indent, and hands the same two spaces back to </body>.
const ORDER_SCRIPT_TAG = `  <script src="script.js"></script>
  `;
const ORDER_CSS = [
  `:root {
  --surface: #ffffff;
  --border: #e5e7eb;
  --text: #111827;
  --muted: #6b7280;
  --accent: #d97706;
  --brand: #f59e0b;
}

body {
  margin: 0;
  padding: 22px;
  background: #f3f4f6;
  color: var(--text);
  font-family: system-ui, -apple-system, sans-serif;
}
`,
  `
.order {
  max-width: 380px;
  margin: 0 auto;
  padding: 20px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
}

.order__store { margin: 0; font-size: 11px; font-weight: 800; letter-spacing: 0.14em; color: var(--brand); }
.order__title { margin: 4px 0 12px; font-size: 20px; color: var(--text); }

.item { display: flex; gap: 14px; align-items: center; padding: 12px 0; border-top: 1px solid var(--border); }
.item__shot { width: 64px; height: 64px; display: flex; align-items: center; justify-content: center; border-radius: 12px; background: #f0f4ff; overflow: hidden; flex-shrink: 0; }
.item__img { width: 56px; height: 56px; object-fit: contain; }
.item__name { margin: 0 0 4px; font-weight: 700; font-size: 14px; color: var(--text); }
.item__price { margin: 0; display: flex; gap: 8px; align-items: baseline; font-variant-numeric: tabular-nums; }
.item__price s { font-size: 12px; color: var(--muted); text-decoration-color: #9ca3af; }
.item__saved { font-size: 12px; font-weight: 600; color: #16a34a; }

.row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; border-top: 1px solid var(--border); font-variant-numeric: tabular-nums; }
.row span:first-child { color: var(--muted); }
.row--total { font-size: 18px; font-weight: 800; border-top: 2px solid var(--border); margin-top: 2px; }
.row--total span:last-child { color: var(--text); }

.note { margin: 10px 0 0; padding: 8px 10px; border-radius: 8px; font-size: 12.5px; font-weight: 600; }
.note--good { color: #166534; background: #f0fdf4; }
.note--warn { color: #92400e; background: #fffbeb; }
`,
];
// Tour types the section headings. The learner stores the price after the tour.
const ORDER_SCRIPT = [
  `
// ── The shoe ──────────────────────────────

`,
  `
// ── The bill ──────────────────────────────


// ── The rules ─────────────────────────────


// ── Onto the page ─────────────────────────
`,
];
const ORDER_SCRIPT_STARTER = ORDER_SCRIPT.join('');
// The starting index.html: the intro's chunks, with the script tag it types in
// just ahead of </body>.
const ORDER_HTML_FULL = ORDER_HTML.join('').replace('</body>\n', ORDER_SCRIPT_TAG + '</body>\n');

export const orderSummary: ModuleTopic = {
  id: 'order-summary',
  title: 'Build the Nilaya order page',
  exercises: [
    {
      id: 'order-summary-1',
      task: "Make Nilaya's order page show the right numbers: work out every value in your script.js and put it on the page.",
      checklist: [
        "The shoe's price shows",
        'The old price, the saving, the pairs and the subtotal show',
        'What they pay shows, and adds up',
        'Free returns show only when they should',
        'The low-stock warning shows only when few pairs are left',
      ],
      appProject: {
        files: [
          { name: 'index.html', language: 'html', content: ORDER_HTML_FULL, readOnly: true },
          { name: 'styles.css', language: 'css', content: ORDER_CSS.join(''), readOnly: true },
          { name: 'script.js', language: 'javascript', content: ORDER_SCRIPT_STARTER },
        ],
        editable: 'open',
        maxFiles: 6,
        site: { title: 'localhost', url: 'localhost:5173/order-confirmed' },
        pageSpots: {
          price: 'the price of one pair',
          fullPrice: 'the old price, crossed out',
          saved: 'how much the customer saves',
          pairs: 'the Pairs row',
          subtotal: 'the Subtotal row',
          delivery: 'the Delivery row',
          toPay: 'the You pay row',
          returns: 'the free returns line (hidden at first)',
          stock: 'the low-stock warning (hidden at first)',
          stockLeft: 'the number inside the low-stock warning',
        },
        showBlank: [
          { selector: '#price', text: '—' },
          { selector: '#fullPrice', text: '' },
          { selector: '#saved', text: '' },
          { selector: '#pairs', text: '—' },
          { selector: '#subtotal', text: '—' },
          { selector: '#delivery', text: '—' },
          { selector: '#toPay', text: '—' },
          { selector: '#returns', hidden: true },
          { selector: '#stock', hidden: true },
          { selector: '#stockLeft', text: '' },
        ],
        goals: [
          {
            label: "The shoe's price shows",
            detail: 'The price of one pair shows on the shoe.',
            showMe: [
              {
                point: '#price',
                say: 'The price of one pair: two thousand, four hundred and ninety nine.',
                set: [{ selector: '#price', text: '2499' }],
              },
            ],
          },
          {
            label: 'The old price, the saving, the pairs and the subtotal show',
            detail:
              'The old price crossed out, the saving (the old price minus the new one), how many pairs, and the subtotal. Money amounts show with ₹ in front, including the price.',
            showMe: [
              {
                point: '#price',
                say: 'The price now has the rupee sign in front.',
                set: [{ selector: '#price', text: '₹2499' }],
              },
              {
                point: '#fullPrice',
                say: 'Beside it, the old price, crossed out. Two thousand, nine hundred and ninety nine rupees.',
                set: [{ selector: '#fullPrice', text: '₹2999' }],
              },
              {
                point: '#saved',
                say: 'The saving is the old price minus the new one. Five hundred rupees.',
                set: [{ selector: '#saved', text: 'Save ₹500' }],
              },
              {
                point: '#pairs',
                say: 'Two pairs were ordered.',
                set: [{ selector: '#pairs', text: '2' }],
              },
              {
                point: '#subtotal',
                say: 'The subtotal is two pairs at the price of one. Four thousand, nine hundred and ninety eight rupees.',
                set: [{ selector: '#subtotal', text: '₹4998' }],
              },
            ],
          },
          {
            label: 'What they pay shows, and adds up',
            detail:
              'Delivery on its row, and the total they pay: the subtotal plus delivery. Both show with ₹ in front.',
            showMe: [
              {
                point: '#delivery',
                say: 'Delivery is ninety nine rupees.',
                set: [{ selector: '#delivery', text: '₹99' }],
              },
              {
                point: '#toPay',
                say: 'What they pay is the subtotal plus delivery. Five thousand and ninety seven.',
                set: [{ selector: '#toPay', text: '₹5097' }],
              },
            ],
          },
          {
            label: 'Free returns show only when they should',
            detail: 'The order is over ₹5,000, so returns are free.',
            showMe: [
              {
                point: '#returns',
                say: 'The order is over five thousand rupees, so free returns show.',
                set: [{ selector: '#returns', hidden: false }],
              },
            ],
          },
          {
            label: 'The low-stock warning shows only when few pairs are left',
            detail:
              'Five pairs are on the shelf. After the order, warn only if one to three are left.',
            showMe: [
              {
                point: '#stock',
                say: 'Two pairs were ordered, leaving three. The warning shows with how many are left.',
                set: [
                  { selector: '#stock', hidden: false },
                  { selector: '#stockLeft', text: '3' },
                ],
              },
            ],
          },
        ],
        check: `const text = (sel) => ((document.querySelector(sel) || {}).textContent || "").trim();
const num = (sel) => { const d = text(sel).replace(/[^0-9.-]/g, ""); return d ? Number(d) : NaN; };
const shown = (sel) => { const el = document.querySelector(sel); return !!el && !el.hidden; };
const rupee = (sel) => text(sel).includes("₹");
const subtotal = 2499 * 2;
const toPay = subtotal + 99;
const left = 5 - 2;
const low = left > 0 && left <= 3;
return [
  { label: "The shoe's price shows",
    pass: num("#price") === 2499,
    detail: "The shoe's price isn't showing the right number." },
  { label: "The old price, the saving, the pairs and the subtotal show",
    pass: num("#price") === 2499 && rupee("#price") && num("#fullPrice") === 2999 && rupee("#fullPrice") && num("#saved") === 500 && rupee("#saved") && num("#pairs") === 2 && num("#subtotal") === subtotal && rupee("#subtotal"),
    detail: "The old price, the saving, the pairs, or the subtotal isn't right, or a money amount is missing ₹." },
  { label: "What they pay shows, and adds up",
    pass: num("#delivery") === 99 && rupee("#delivery") && num("#toPay") === toPay && rupee("#toPay"),
    detail: "The delivery or what they pay doesn't add up, or is missing ₹." },
  { label: "Free returns show only when they should",
    pass: shown("#returns") === (toPay >= 5000),
    detail: "The free-returns line shows when it shouldn't, or hides when it should show." },
  { label: "The low-stock warning shows only when few pairs are left",
    pass: shown("#stock") === low && (!low || num("#stockLeft") === left),
    detail: "The low-stock warning shows at the wrong time, or shows the wrong number of pairs left." },
];
`,
        tour: {
          steps: [
            {
              id: 'os-welcome',
              chapter: 'Tour',
              at: { region: 'browser' },
              say: "You've seen the finished page. Let's build it.",
              voice:
                "Okay! You've just seen the finished page. Now let's build it, together. I'll make the page... and you'll work out the numbers.",
            },
            {
              id: 'os-files',
              at: { region: 'explorer' },
              say: 'Your files live here.',
              voice: 'On the left are your files. Right now, the project is empty.',
            },
            {
              id: 'os-editor',
              at: { region: 'editor' },
              say: 'You write code here.',
              voice: "The middle is the editor. It's where code gets written.",
            },
            {
              id: 'os-browser',
              at: { region: 'browser' },
              say: 'Your page shows up here.',
              voice: 'And on the right, a browser. Whatever the files say, it shows.',
            },
            {
              id: 'os-task-page',
              at: { region: 'task' },
              say: 'Tap Task to see the goal, on the page.',
              voice:
                "If you forget what you're building, tap Task, up here. I'll show you the goal, right on the page.",
            },

            {
              id: 'os-html-create',
              chapter: 'HTML',
              create: { file: 'index.html', language: 'html' },
              at: { file: 'index.html' },
              say: "HTML says what's on the page.",
              voice: "First file. Index dot H T M L. H T M L says what's on the page.",
            },
            {
              id: 'os-html-head',
              type: { file: 'index.html', code: ORDER_HTML[0], fast: true },
              at: { file: 'index.html', line: '<head>' },
              cues: [{ word: 'still blank', at: { region: 'browser' }, say: 'Nothing shows yet.' }],
              say: 'This part sets up the page.',
              voice:
                "This top part is setup. The page's title, and a link to the styles. None of it shows on the page... still blank.",
            },
            {
              id: 'os-html-title',
              type: { file: 'index.html', code: ORDER_HTML[1] },
              at: { file: 'index.html', line: '<h1' },
              cues: [{ word: 'there it is', at: { app: '.order__title' }, say: 'There it is!' }],
              say: '<h1> is a tag: a big heading.',
              voice:
                "See these angle brackets? That's called a tag. H one is a big heading. The text between the tags shows on the page... and there it is!",
            },
            {
              id: 'os-html-id',
              type: { file: 'index.html', code: ORDER_HTML[2] },
              at: { file: 'index.html', line: 'id="price"' },
              say: 'An id names an element, so JavaScript can find it.',
              voice:
                "Now look at this. I-D equals price. An id gives an element a name... and that's how your JavaScript will find it. It's empty for now.",
            },
            {
              id: 'os-html-rows',
              type: { file: 'index.html', code: ORDER_HTML[3], fast: true },
              at: { file: 'index.html', line: 'id="toPay"' },
              say: 'Every row gets an id too.',
              voice: 'Every row gets an id too. Pairs, subtotal, delivery, and what they pay.',
            },
            {
              id: 'os-html-notes',
              type: { file: 'index.html', code: ORDER_HTML[4], fast: true },
              at: { file: 'index.html', line: 'id="returns"' },
              say: 'These two lines start hidden.',
              voice:
                'And two lines that start hidden. Free returns, and a low stock warning. Your code will decide when they show.',
            },
            {
              id: 'os-html-plain',
              at: { region: 'browser' },
              say: "It's all there. But plain.",
              voice: "So... it's all there. But, uh, it looks pretty plain. Time for C S S.",
            },

            {
              id: 'os-css-create',
              chapter: 'CSS',
              create: { file: 'styles.css', language: 'css' },
              at: { file: 'styles.css' },
              say: 'CSS says how it looks.',
              voice: 'New file. Styles dot C S S. C S S says how things look.',
            },
            {
              id: 'os-css-body',
              type: { file: 'styles.css', code: ORDER_CSS[0] },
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
              id: 'os-css-rest',
              type: { file: 'styles.css', code: ORDER_CSS[1], fast: true },
              at: { app: '.order' },
              say: 'Now the card, the rows and the notes.',
              voice: 'Now the card, the rows, and the notes. Done.',
            },

            {
              id: 'os-js-create',
              chapter: 'Your file',
              create: { file: 'script.js', language: 'javascript' },
              at: { file: 'script.js' },
              say: 'script.js is yours. All the JavaScript goes here.',
              voice:
                "Now, the file that's yours. Script dot J S. Every line of JavaScript on this page... you'll write.",
            },
            {
              id: 'os-js-link',
              open: 'index.html',
              type: { file: 'index.html', code: ORDER_SCRIPT_TAG, before: '</body>' },
              at: { file: 'index.html', line: 'script.js' },
              say: 'This line makes the page run script.js.',
              voice:
                "But the page doesn't know about it yet. This one line, a script tag, tells the page to run script dot J S.",
            },
            {
              id: 'os-js-shoe',
              open: 'script.js',
              type: { file: 'script.js', code: ORDER_SCRIPT[0], fast: true },
              at: { file: 'script.js', line: 'The shoe' },
              say: 'Shoe facts go under this heading — starting with the price.',
              voice:
                'Next section: the shoe. Facts about what they ordered go here. You will start with the price.',
            },
            {
              id: 'os-js-scaffold',
              type: { file: 'script.js', code: ORDER_SCRIPT[1], fast: true },
              at: { file: 'script.js', line: 'Onto the page' },
              say: 'The file follows a plan, top to bottom.',
              voice:
                'The rest of the file is a plan, top to bottom. The bill, the rules... and then, onto the page.',
            },
            {
              id: 'os-recap',
              open: 'script.js',
              at: { file: 'script.js', line: 'The shoe' },
              say: 'Your turn: store 2499 in a variable, and show it as the price.',
              voice:
                "Quick recap. H T M L is what's on the page. C S S is how it looks. Script dot J S is yours. Start under the shoe: store two thousand, four hundred and ninety nine in a variable, and show that number as the price. Open Task if you need the goal. Let's go!",
            },
          ],
          leaveAt: { file: 'script.js', line: 'The shoe' },
        },
      },
      demoApp: {
        files: [
          { name: 'index.html', language: 'html', content: ORDER_HTML_FULL },
          { name: 'styles.css', language: 'css', content: ORDER_CSS.join('') },
          {
            name: 'script.js',
            language: 'javascript',
            content: `const price = 2499;
const fullPrice = 2999;
const pairs = 2;
let stockLeft = 5;
stockLeft = stockLeft - pairs;

const subtotal = price * pairs;
const delivery = 99;
const toPay = subtotal + delivery;

const freeReturns = toPay >= 5000;
const lowStock = stockLeft > 0 && stockLeft <= 3;

document.querySelector("#price").textContent = "₹" + price;
document.querySelector("#fullPrice").textContent = "₹" + fullPrice;
document.querySelector("#saved").textContent = "Save ₹" + (fullPrice - price);
document.querySelector("#pairs").textContent = pairs;
document.querySelector("#subtotal").textContent = "₹" + subtotal;
document.querySelector("#delivery").textContent = "₹" + delivery;
document.querySelector("#toPay").textContent = "₹" + toPay;
document.querySelector("#returns").hidden = !freeReturns;
document.querySelector("#stock").hidden = !lowStock;
document.querySelector("#stockLeft").textContent = stockLeft;
`,
          },
        ],
      },
      celebration: {
        badge: 'Project 1 shipped',
        headline: 'You built a real order page.',
        subline:
          'The order, the bill, free returns, the stock warning: every one of them is JavaScript you wrote and can explain. `let` for the stock that changes, `const` for the facts, operators for the sums and the rules, and one line per element to put it on the page.',
        teaser: 'Next: a page that reacts when the customer taps something.',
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
                  say: "This is Nilaya's order page: what a customer sees right after ordering. Two pairs of Kora Running Shoes.",
                  point: '.order__title',
                },
                { say: 'The price, and what you save on each pair.', point: '#price' },
                { say: 'Two pairs, the subtotal, delivery, and what you pay.', point: '#toPay' },
                {
                  say: 'The order is over ₹5,000, so returns are free. And only **3 pairs** are left on the shelf, so the page warns that stock is low.',
                  point: '#stock',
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
