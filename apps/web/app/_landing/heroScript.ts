// The hero demo is a pure function of time: heroFrame(t) says what every part of the app shows at
// t ms, and the demo loops every HERO_END ms. Every value the preview or the console shows is what
// the code produces at that moment (0 + "1240" + "890" really is "01240890", and typeof a data-*
// attribute really is "string").
//
// Each lesson runs the product's loop: Learn (the coach teaches like a screencast instructor,
// typing and talking, in subtitles), Build (the student's turn, from a task), and Check (the
// student runs the checks and they turn green). HTML and JavaScript play it in full; JavaScript
// is where the student gets stuck and the coach helps, working in the workspace and asking, never
// handing over the fix. CSS, React and Node play it quickly, to show it repeats to a live link.

export const LIVE_URL = 'nilaya-yourname.app';

export type StageId = 'html' | 'css' | 'js' | 'react' | 'node' | 'deploy';
export type Step = 'learn' | 'build' | 'check';

const AT = {
  // HTML: the full loop, without getting stuck
  htmlCoachH1: [800, 1500],
  htmlPoint: [1800, 2700],
  htmlCoachItem: [2800, 5000],
  htmlBuild: 7000,
  htmlType: [8200, 12000],
  htmlRun: 13000,
  htmlTicks: [13500, 13900, 14300],
  // CSS: quick
  css: 16500,
  cssCoach: [16800, 17800],
  cssBuild: 18300,
  cssType: [18700, 20300],
  styled: 20400,
  cssRun: 21000,
  cssTicks: [21400, 21700],
  // JavaScript: the full loop, with getting stuck
  js: 22500,
  repl1: [23300, 24100],
  repl1Out: 24300,
  repl2: [25500, 26500],
  repl2Out: 26800,
  replPoint: [27700, 29800],
  jsBuild: 30000,
  jsType: [30500, 32500],
  add1: 32900,
  add2: 33300,
  noticed: 33700,
  logType: [34600, 35500],
  reload1: [35600, 35850],
  logAdd1: 36100,
  logAdd2: 36500,
  drift: 36800,
  drift2: 37400,
  toCoach: 37900,
  tap: 38300,
  coachToConsole: 39300,
  glue: 39800,
  coachToPrice: 42700,
  tuesday: 43200,
  coachTypeLog: [46000, 46900],
  reload2: [47000, 47250],
  typeofAdd: 47600,
  coachToString: 47800,
  ask: 48100,
  coachHome: 51400,
  coachDone: 52000,
  fixOpen: [52200, 52800],
  fixClose: 53100,
  reload3: [53300, 53550],
  fixAdd1: 53900,
  fixAdd2: 54300,
  jsRun: 54800,
  jsTicks: [55300, 55700, 56100],
  twice: 56600,
  coachQuiet: 59300,
  // React: quick, with the review coming back
  react: 59500,
  reactCoach: [59800, 60700],
  reactBuild: 61000,
  reactType: [61200, 62800],
  reactAdd1: 63200,
  reactAdd2: 63600,
  review: 64000,
  answer: 65200,
  reviewDone: 65900,
  reactRun: 66100,
  reactTicks: [66500, 66800],
  // Node + MongoDB: quick
  node: 67500,
  nodeCoach: [67800, 68600],
  nodeBuild: 69000,
  nodeType: [69200, 70700],
  devStart: 70800,
  placeOrder: 72200,
  nodeRun: 73000,
  nodeTicks: [73400, 73700],
  // Deploy
  deploy: 74500,
  deployClick: 75300,
  deploySteps: [76000, 76600, 77200],
  live: 77800,
  deployClose: 80300,
} as const;

export const HERO_END = 82500;
// The still frame for reduced motion: the coach ringing price, its card, and the wrong total.
export const HERO_STILL = 44300;

/** The stack, for the path strip under the demo. */
export const PATH: { id: StageId; label: string; start: number }[] = [
  { id: 'html', label: 'HTML', start: 0 },
  { id: 'css', label: 'CSS', start: AT.css },
  { id: 'js', label: 'JavaScript', start: AT.js },
  { id: 'react', label: 'React', start: AT.react },
  { id: 'node', label: 'Node + MongoDB', start: AT.node },
  { id: 'deploy', label: 'Deploy', start: AT.deploy },
];

interface Lesson {
  stage: Exclude<StageId, 'deploy'>;
  build: number;
  run: number;
  ticks: readonly number[];
  task: string;
  checks: string[];
}

const LESSONS: Lesson[] = [
  {
    stage: 'html',
    build: AT.htmlBuild,
    run: AT.htmlRun,
    ticks: AT.htmlTicks,
    task: 'Add the cotton throw at ₹890 with its own button, then a total.',
    checks: ['Cotton throw shows ₹890', 'Each product has a button', 'The page shows a total'],
  },
  {
    stage: 'css',
    build: AT.cssBuild,
    run: AT.cssRun,
    ticks: AT.cssTicks,
    task: 'Put the products side by side, with dark buttons.',
    checks: ['Products sit side by side', 'Buttons are dark'],
  },
  {
    stage: 'js',
    build: AT.jsBuild,
    run: AT.jsRun,
    ticks: AT.jsTicks,
    task: 'Make each Add to cart button add its price to the total.',
    checks: ['Total starts at ₹0', 'Two items show ₹2,130', 'Total updates on every add'],
  },
  {
    stage: 'react',
    build: AT.reactBuild,
    run: AT.reactRun,
    ticks: AT.reactTicks,
    task: 'Render one card per product, and count the cart.',
    checks: ['Cards come from the data', 'Cart count goes up'],
  },
  {
    stage: 'node',
    build: AT.nodeBuild,
    run: AT.nodeRun,
    ticks: AT.nodeTicks,
    task: 'Save each order and send back its ID.',
    checks: ['Orders are saved', 'The order ID comes back'],
  },
];

const STEP_LABEL: Record<Step, string> = { learn: 'Learn', build: 'Build', check: 'Check' };

// Geometry of the app area, in px from its top-left. The panels are laid out with these numbers,
// so the cursors and the coach's cards land on what they point at.
export const GEO = {
  appH: 496,
  topBarH: 40,
  explorerW: 150,
  previewW: 380,
  tabsH: 36,
  codeTop: 8,
  lineH: 18,
  charW: 6.9, // Geist Mono's advance is 0.6em, at 11.5px
  gutterW: 40,
  panelH: 112,
  panelTabsH: 28,
  // The coach's chip in the top bar: its left edge, and its mark's centre.
  chipX: 196,
  chipMarkX: 210,
  // The top bar's buttons, from the right edge: Deploy, then Run checks.
  deployW: 80,
  runW: 96,
  // Inside the preview, from its top: the Add to cart buttons and the total row.
  addY: 216,
  totalY: 270,
  cardW: 300,
} as const;

/** A point inside the app area. `fromRight` measures x from the right edge. */
export interface Point {
  x: number;
  y: number;
  fromRight?: boolean;
}

export const lineTop = (line: number) => GEO.topBarH + GEO.tabsH + GEO.codeTop + line * GEO.lineH;
const lineY = (line: number) => lineTop(line) + GEO.lineH / 2;
const colX = (col: number) => GEO.explorerW + GEO.gutterW + col * GEO.charW;
const panelLineY = (i: number) =>
  GEO.appH - GEO.panelH + GEO.panelTabsH + 6 + i * GEO.lineH + GEO.lineH / 2;
const panelColX = (col: number) => GEO.explorerW + 16 + col * GEO.charW;

const COACH_HOME: Point = { x: GEO.chipMarkX, y: GEO.topBarH / 2 };
const ASK_COACH: Point = { x: GEO.chipX + 70, y: GEO.topBarH / 2 + 2 };

const addButton = (index: number, columns: 2 | 3): Point => {
  const inner = GEO.previewW - 24;
  const card = (inner - (columns - 1) * 10) / columns;
  const centre = 12 + index * (card + 10) + card / 2;
  return { x: GEO.previewW - centre, y: GEO.topBarH + GEO.addY, fromRight: true };
};
const TOTAL: Point = { x: 44, y: GEO.topBarH + GEO.totalY, fromRight: true };
const PLACE_ORDER: Point = { x: 52, y: GEO.topBarH + GEO.totalY, fromRight: true };
const DEPLOY_BUTTON: Point = { x: 12 + GEO.deployW / 2, y: GEO.topBarH / 2 + 2, fromRight: true };
const RUN_CHECKS: Point = {
  x: 12 + GEO.deployW + 8 + GEO.runW / 2,
  y: GEO.topBarH / 2 + 2,
  fromRight: true,
};
const PREVIEW_HEADING: Point = { x: GEO.previewW - 70, y: GEO.topBarH + 70, fromRight: true };
// The review card's "53" answer. The card hangs from the coach's chip; see ReviewCard.
const REVIEW_ANSWER: Point = { x: GEO.chipX + 12 + 56 + 8 + 30, y: GEO.topBarH + 6 + 81 };

// index.html: the coach writes the heading and the first product, the student the rest.
const HTML_H1 = '<h1>Nilaya</h1>\n';
const HTML_ITEM = `<main>
  <article>
    <h2>Brass lamp</h2>
    <p>₹1,240</p>
    <button data-price="1240">Add to cart</button>
  </article>
`;
const HTML_STUDENT = `  <article>
    <h2>Cotton throw</h2>
    <p>₹890</p>
    <button data-price="890">Add to cart</button>
  </article>
</main>
<p>Total: <span id="total">₹0</span></p>`;

const CSS_COACH = `body { margin: 0; font-family: system-ui; }
h1 { padding: 12px 16px; letter-spacing: 0.2em; }
`;
const CSS_STUDENT = `main { display: grid; grid-template-columns: 1fr 1fr; }
article { border: 1px solid #e4e4e7; border-radius: 8px; }
button { background: #111; color: white; }`;

const JS = `const totalEl = document.querySelector("#total");
let total = 0;

function addToCart(button) {
  const price = button.dataset.price;
  total = total + price;
  totalEl.textContent = "₹" + total.toLocaleString("en-IN");
}

document.querySelectorAll("button").forEach((b) => {
  b.onclick = () => addToCart(b);
});`;

const PRICE_LINE = 4;
const BUG_LINE = 5;
const BUG_PREFIX = '  total = total + ';
const STUDENT_LOG = '  console.log(total);';
const COACH_LOG = '  console.log(typeof price);';

// The lesson's example, typed into the console: plain numbers, which add up fine. The student's
// own code reads the price from the page, as text, which is where it goes wrong.
const REPL_1 = 'let total = 0';
const REPL_2 = 'total = total + 1240';

const REACT_COACH = `import { useState } from "react";
import Header from "./Header";
import ProductCard from "./ProductCard";
import { products } from "./products";
`;
const REACT_STUDENT = `export default function App() {
  const [cart, setCart] = useState([]);
  return (
    <>
      <Header count={cart.length} />
      {products.map((p) => (
        <ProductCard key={p.id} product={p}
          onAdd={() => setCart([...cart, p])} />
      ))}
    </>
  );
}`;

const NODE_COACH = `import express from "express";
import mongoose from "mongoose";
import { Order } from "./models/Order.js";
`;
const NODE_STUDENT = `
const app = express();
app.use(express.json());
await mongoose.connect(process.env.MONGO_URL);

app.post("/orders", async (req, res) => {
  const order = await Order.create(req.body);
  res.status(201).json({ id: order._id });
});

app.listen(3000);`;

export const ORDER_ID = '6650f1c2a9e41b7d3c2e8a10';

export interface ExplorerEntry {
  name: string;
  kind: 'html' | 'css' | 'js' | 'jsx' | 'json' | 'folder' | 'folder-closed';
  depth: 0 | 1 | 2;
}

const PLAIN_FILES: (ExplorerEntry & { at: number })[] = [
  { name: 'index.html', kind: 'html', depth: 0, at: 0 },
  { name: 'style.css', kind: 'css', depth: 0, at: AT.css },
  { name: 'script.js', kind: 'js', depth: 0, at: AT.js },
];
const REACT_FILES: ExplorerEntry[] = [
  { name: 'index.html', kind: 'html', depth: 0 },
  { name: 'package.json', kind: 'json', depth: 0 },
  { name: 'src', kind: 'folder', depth: 0 },
  { name: 'main.jsx', kind: 'jsx', depth: 1 },
  { name: 'App.jsx', kind: 'jsx', depth: 1 },
  { name: 'Header.jsx', kind: 'jsx', depth: 1 },
  { name: 'ProductCard.jsx', kind: 'jsx', depth: 1 },
  { name: 'products.js', kind: 'js', depth: 1 },
];
const NODE_FILES: ExplorerEntry[] = [
  { name: 'client', kind: 'folder-closed', depth: 0 },
  { name: 'server', kind: 'folder', depth: 0 },
  { name: 'models', kind: 'folder', depth: 1 },
  { name: 'Order.js', kind: 'js', depth: 2 },
  { name: 'index.js', kind: 'js', depth: 1 },
  { name: 'package.json', kind: 'json', depth: 1 },
];

export type Who = 'you' | 'coach';

export interface EditorLine {
  text: string;
  /** Text inside this line the coach is ringing. */
  ring?: string;
  /** The coach wrote this line: 'typing' while its text is fresh, 'wrote' after. */
  coach?: 'typing' | 'wrote';
}

export type Tone = 'plain' | 'error' | 'ok';
export type Pressing = 'lamp' | 'throw' | 'order' | null;

export interface PreviewFrame {
  look: 'bare' | 'styled';
  /** How many lines of index.html exist yet; the bare page grows with them. */
  htmlLines: number;
  products: 2 | 3;
  badge: number | null;
  total: string;
  tone: Tone;
  /** Changes each time the total turns right, to replay the green flash. */
  flash: number;
  pressing: Pressing;
  placeOrder: boolean;
  view: 'shop' | 'order';
  url: string;
  live: boolean;
  reloading: boolean;
}

export type CommentAnchor = { kind: 'line'; line: number } | { kind: 'panel' } | { kind: 'chip' };

export interface CoachComment {
  id: string;
  text: string;
  tag?: string;
  at: CommentAnchor;
}

export interface DeployFrame {
  done: number;
  live: boolean;
}

export type ChipState = 'watching' | 'reading' | 'working' | 'yourTurn' | 'talking';

export interface CoachChip {
  state: ChipState;
  label: string;
}

export interface StepperFrame {
  lesson: string;
  step: Step;
  /** The coach is helping with the Build step. */
  helping: boolean;
  passed: boolean;
}

export interface ChecksFrame {
  checks: string[];
  done: number;
}

export interface PanelLine {
  text: string;
  kind?: 'input' | 'output';
}

export interface HeroFrame {
  stage: StageId;
  stepper: StepperFrame | null;
  explorer: ExplorerEntry[];
  file: string;
  toast: string | null;
  lines: EditorLine[];
  /** Whoever is typing in the editor, and where their caret is. */
  caret: { line: number; col: number; who: Who } | null;
  panel: {
    tab: 'console' | 'terminal';
    lines: PanelLine[];
    ring: number | null;
    caret: { line: number; col: number; who: Who } | null;
  };
  preview: PreviewFrame;
  mouse: (Point & { down: boolean }) | null;
  /** The coach's pointer when it is out of its chip and not typing. */
  coach: Point | null;
  chip: CoachChip;
  /** The panel the coach is working in, outlined so the eye knows where to look. */
  coachIn: 'editor' | 'panel' | null;
  chipPressed: boolean;
  /** What the coach is saying as it teaches, shown as a subtitle. */
  subtitle: { id: string; text: string } | null;
  task: { text: string; checks: string[] } | null;
  checks: ChecksFrame | null;
  runPressed: boolean;
  comment: CoachComment | null;
  review: { answered: boolean } | null;
  deploy: DeployFrame | null;
  deployPressed: boolean;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const between = (t: number, [from, to]: readonly [number, number]) =>
  clamp01((t - from) / (to - from));
const typed = (code: string, t: number, window: readonly [number, number]) =>
  code.slice(0, Math.round(code.length * between(t, window)));
const toLines = (code: string): EditorLine[] => code.split('\n').map((text) => ({ text }));
const within = (t: number, from: number, to: number) => t >= from && t < to;
const typingNow = (t: number, window: readonly [number, number]) =>
  t >= window[0] && t < window[1] + 300;

export function stageAt(t: number): StageId {
  let stage: StageId = 'html';
  for (const step of PATH) if (t >= step.start) stage = step.id;
  return stage;
}

const lessonOf = (stage: StageId) => LESSONS.find((l) => l.stage === stage) ?? null;

function stepAt(t: number, lesson: Lesson): Step {
  if (t >= lesson.run) return 'check';
  if (t >= lesson.build) return 'build';
  return 'learn';
}

export function chapterAt(t: number): string {
  const stage = stageAt(t);
  const label = PATH.find((p) => p.id === stage)?.label ?? '';
  const lesson = lessonOf(stage);
  if (!lesson) return label;
  if (stage === 'js' && within(t, AT.tap, AT.fixClose)) return `${label} · Coach helping`;
  return `${label} · ${STEP_LABEL[stepAt(t, lesson)]}`;
}

// Lines the coach typed keep their highlight a moment after the last character, then fade.
const coachMark = (t: number, end: number): 'typing' | 'wrote' =>
  t < end + 800 ? 'typing' : 'wrote';

/** The editor for a lesson where the coach writes the start and the student writes the rest. */
function sharedFile(
  t: number,
  coach: { code: string; windows: (readonly [number, number])[]; parts: string[] },
  student: { code: string; window: readonly [number, number] },
) {
  let code = '';
  let coachCaret: { line: number; col: number } | null = null;
  coach.parts.forEach((part, i) => {
    const before = code;
    code += typed(part, t, coach.windows[i]);
    if (typingNow(t, coach.windows[i]) && code.length > before.length) {
      const lines = code.replace(/\n$/, '').split('\n');
      coachCaret = { line: lines.length - 1, col: lines[lines.length - 1].length };
    }
  });
  const coachLineCount = coach.code.split('\n').length - 1;
  const coachEnd = coach.windows[coach.windows.length - 1][1];
  code += typed(student.code, t, student.window);
  const lines = toLines(code);
  for (let i = 0; i < Math.min(coachLineCount, lines.length); i++) {
    lines[i].coach = coachMark(t, coachEnd);
  }
  let caret: HeroFrame['caret'] = null;
  const coachAt = coachCaret as { line: number; col: number } | null;
  if (coachAt) caret = { ...coachAt, who: 'coach' };
  else if (typingNow(t, student.window) && t >= student.window[0]) {
    caret = { line: lines.length - 1, col: lines[lines.length - 1].text.length, who: 'you' };
  }
  return { lines, caret };
}

function htmlCode(t: number) {
  return (
    typed(HTML_H1, t, AT.htmlCoachH1) +
    typed(HTML_ITEM, t, AT.htmlCoachItem) +
    typed(HTML_STUDENT, t, AT.htmlType)
  );
}

function jsLines(t: number) {
  if (t < AT.jsType[0]) return { lines: [{ text: '' }], caret: null };
  const lines = toLines(typed(JS, t, AT.jsType));
  let caret: HeroFrame['caret'] = typingNow(t, AT.jsType)
    ? { line: lines.length - 1, col: lines[lines.length - 1].text.length, who: 'you' }
    : null;
  if (t < AT.logType[0]) return { lines, caret };

  // The student's own attempt: log the total and look at it.
  const log = typed(STUDENT_LOG, t, AT.logType);
  lines.splice(BUG_LINE + 1, 0, { text: log });
  caret = t < AT.logType[1] + 300 ? { line: BUG_LINE + 1, col: log.length, who: 'you' } : null;

  let bug = BUG_LINE;
  if (t >= AT.coachTypeLog[0]) {
    const text = typed(COACH_LOG, t, AT.coachTypeLog);
    lines.splice(PRICE_LINE + 1, 0, { text, coach: coachMark(t, AT.coachTypeLog[1]) });
    if (typingNow(t, AT.coachTypeLog)) {
      caret = { line: PRICE_LINE + 1, col: text.length, who: 'coach' };
    }
    bug += 1;
  }
  if (within(t, AT.tuesday, AT.coachTypeLog[0])) lines[bug].ring = 'price';

  if (t >= AT.fixOpen[0]) {
    const open = typed('Number(', t, AT.fixOpen);
    const close = t >= AT.fixClose ? ')' : '';
    lines[bug] = { text: `${BUG_PREFIX}${open}price${close};` };
    if (t < AT.fixClose + 300) {
      caret = {
        line: bug,
        col: BUG_PREFIX.length + open.length + (close ? 'price)'.length : 0),
        who: 'you',
      };
    }
  }
  return { lines, caret };
}

function editorAt(t: number, stage: StageId) {
  if (stage === 'html') {
    return {
      file: 'index.html',
      ...sharedFile(
        t,
        {
          code: HTML_H1 + HTML_ITEM,
          parts: [HTML_H1, HTML_ITEM],
          windows: [AT.htmlCoachH1, AT.htmlCoachItem],
        },
        { code: HTML_STUDENT, window: AT.htmlType },
      ),
    };
  }
  if (stage === 'css') {
    return {
      file: 'style.css',
      ...sharedFile(
        t,
        { code: CSS_COACH, parts: [CSS_COACH], windows: [AT.cssCoach] },
        { code: CSS_STUDENT, window: AT.cssType },
      ),
    };
  }
  if (stage === 'js') return { file: 'script.js', ...jsLines(t) };
  if (stage === 'react') {
    return {
      file: 'App.jsx',
      ...sharedFile(
        t,
        { code: REACT_COACH, parts: [REACT_COACH], windows: [AT.reactCoach] },
        { code: REACT_STUDENT, window: AT.reactType },
      ),
    };
  }
  return {
    file: 'index.js',
    ...sharedFile(
      t,
      { code: NODE_COACH, parts: [NODE_COACH], windows: [AT.nodeCoach] },
      { code: NODE_STUDENT, window: AT.nodeType },
    ),
  };
}

function explorerAt(t: number, stage: StageId): ExplorerEntry[] {
  if (stage === 'react') return REACT_FILES;
  if (stage === 'node' || stage === 'deploy') return NODE_FILES;
  return PLAIN_FILES.filter((entry) => t >= entry.at);
}

/** The lesson's example in the console: what the coach types, and what the console answers. */
function replAt(t: number): HeroFrame['panel'] {
  const lines: PanelLine[] = [];
  let caret: HeroFrame['panel']['caret'] = null;
  const input = (code: string, window: readonly [number, number]) => {
    if (t < window[0]) return;
    const text = typed(code, t, window);
    lines.push({ text, kind: 'input' });
    if (typingNow(t, window)) caret = { line: lines.length - 1, col: text.length, who: 'coach' };
  };
  input(REPL_1, AT.repl1);
  if (t >= AT.repl1Out) lines.push({ text: 'undefined', kind: 'output' });
  input(REPL_2, AT.repl2);
  if (t >= AT.repl2Out) lines.push({ text: '1240', kind: 'output' });
  const ring = within(t, AT.replPoint[0], AT.replPoint[1]) ? 3 : null;
  return { tab: 'console', lines, ring, caret };
}

/** The script's console output, as a run of clicks on a fresh page produces it. */
function consoleAt(t: number): HeroFrame['panel'] {
  let lines: string[] = [];
  if (within(t, AT.reload1[0], AT.reload2[0])) {
    if (t >= AT.logAdd1) lines.push('01240');
    if (t >= AT.logAdd2) lines.push('01240890');
  } else if (within(t, AT.reload2[0], AT.reload3[0])) {
    if (t >= AT.typeofAdd) lines.push('string', '01240');
  } else if (t >= AT.reload3[0]) {
    if (t >= AT.fixAdd1) lines.push('string', '1240');
    if (t >= AT.fixAdd2) lines.push('string', '2130');
  }
  lines = lines.slice(-4);
  let ring: number | null = null;
  if (within(t, AT.coachToConsole, AT.coachToPrice)) ring = lines.indexOf('01240890');
  if (within(t, AT.coachToString, AT.coachHome)) ring = lines.indexOf('string');
  return {
    tab: 'console',
    lines: lines.map((text) => ({ text })),
    ring: ring !== null && ring >= 0 ? ring : null,
    caret: null,
  };
}

function terminalAt(t: number): string[] {
  const out: string[] = [];
  if (t >= AT.devStart) out.push('$ npm run dev');
  if (t >= AT.devStart + 400) out.push('Connected to MongoDB');
  if (t >= AT.devStart + 600) out.push('Server running on :3000');
  if (t >= AT.placeOrder + 100) out.push('POST /orders 201');
  if (t >= AT.placeOrder + 200) out.push(`Order saved ${ORDER_ID.slice(0, 8)}…`);
  return out.slice(-4);
}

function panelAt(t: number, stage: StageId): HeroFrame['panel'] {
  if (stage === 'node' || stage === 'deploy') {
    return {
      tab: 'terminal',
      lines: terminalAt(t).map((text) => ({ text })),
      ring: null,
      caret: null,
    };
  }
  if (stage === 'js') return t < AT.jsBuild ? replAt(t) : consoleAt(t);
  return { tab: 'console', lines: [], ring: null, caret: null };
}

function previewAt(t: number, stage: StageId): PreviewFrame {
  const frame: PreviewFrame = {
    look: t >= AT.styled ? 'styled' : 'bare',
    htmlLines: stage === 'html' ? htmlCode(t).split('\n').length : Infinity,
    products: 2,
    badge: null,
    total: '₹0',
    tone: 'plain',
    flash: 0,
    pressing: null,
    placeOrder: false,
    view: 'shop',
    url: 'localhost:3000',
    live: false,
    reloading: false,
  };
  if (stage === 'html' && htmlCode(t).length === 0) frame.htmlLines = 0;
  const press = (at: number, target: Pressing) => {
    if (t >= at - 120 && t < at + 160) frame.pressing = target;
  };
  const reload = (window: readonly [number, number]) => {
    if (within(t, window[0], window[1])) frame.reloading = true;
  };

  if (stage === 'js') {
    [AT.add1, AT.logAdd1, AT.typeofAdd, AT.fixAdd1].forEach((at) => press(at, 'lamp'));
    [AT.add2, AT.logAdd2, AT.fixAdd2].forEach((at) => press(at, 'throw'));
    [AT.reload1, AT.reload2, AT.reload3].forEach(reload);

    const since = [AT.reload3[0], AT.reload2[0], AT.reload1[0], 0].find((r) => t >= r) ?? 0;
    const adds = [
      AT.add1,
      AT.add2,
      AT.logAdd1,
      AT.logAdd2,
      AT.typeofAdd,
      AT.fixAdd1,
      AT.fixAdd2,
    ].filter((at) => at >= since && t >= at).length;
    const fixed = since === AT.reload3[0];
    if (adds === 1) frame.total = fixed ? '₹1,240' : '₹01240';
    if (adds === 2) frame.total = fixed ? '₹2,130' : '₹01240890';
    if (frame.total.startsWith('₹0124') && t >= AT.noticed) frame.tone = 'error';
    if (fixed && adds === 2) {
      frame.tone = 'ok';
      frame.flash = 1;
    }
    return frame;
  }

  if (stage === 'react' || stage === 'node' || stage === 'deploy') {
    frame.products = 3;
    frame.placeOrder = true;
    frame.badge = 0;
    press(AT.reactAdd1, 'lamp');
    press(AT.reactAdd2, 'throw');
    if (t >= AT.reactAdd1) {
      frame.badge = 1;
      frame.total = '₹1,240';
    }
    if (t >= AT.reactAdd2) {
      frame.badge = 2;
      frame.total = '₹2,130';
    }
  }
  if (stage === 'node' || stage === 'deploy') {
    press(AT.placeOrder, 'order');
    if (t >= AT.placeOrder + 200 && t < AT.live) frame.view = 'order';
  }
  if (t >= AT.live) {
    frame.url = LIVE_URL;
    frame.live = true;
  }
  return frame;
}

// The student's mouse: where it heads at each moment. The component eases between them.
const MOUSE: { at: number; to: Point | null; down?: number }[] = [
  { at: 0, to: null },
  { at: AT.htmlRun - 500, to: RUN_CHECKS, down: AT.htmlRun },
  { at: AT.htmlRun + 400, to: null },
  { at: AT.cssRun - 500, to: RUN_CHECKS, down: AT.cssRun },
  { at: AT.cssRun + 400, to: null },
  { at: AT.add1 - 450, to: addButton(0, 2), down: AT.add1 },
  { at: AT.add1 + 120, to: addButton(1, 2), down: AT.add2 },
  { at: AT.add2 + 250, to: TOTAL },
  { at: AT.logType[0] - 200, to: null },
  { at: AT.reload1[1], to: addButton(0, 2), down: AT.logAdd1 },
  { at: AT.logAdd1 + 120, to: addButton(1, 2), down: AT.logAdd2 },
  { at: AT.drift, to: { x: GEO.explorerW + 90, y: panelLineY(1) + 4 } },
  { at: AT.drift2, to: { x: colX(14), y: lineY(BUG_LINE) + 6 } },
  { at: AT.toCoach, to: ASK_COACH, down: AT.tap },
  { at: AT.tap + 300, to: null },
  { at: AT.reload2[1], to: addButton(0, 2), down: AT.typeofAdd },
  { at: AT.typeofAdd + 300, to: null },
  { at: AT.reload3[1], to: addButton(0, 2), down: AT.fixAdd1 },
  { at: AT.fixAdd1 + 120, to: addButton(1, 2), down: AT.fixAdd2 },
  { at: AT.fixAdd2 + 150, to: RUN_CHECKS, down: AT.jsRun },
  { at: AT.jsRun + 400, to: null },
  { at: AT.reactAdd1 - 450, to: addButton(0, 3), down: AT.reactAdd1 },
  { at: AT.reactAdd1 + 120, to: addButton(1, 3), down: AT.reactAdd2 },
  { at: AT.review + 300, to: REVIEW_ANSWER, down: AT.answer },
  { at: AT.answer + 300, to: RUN_CHECKS, down: AT.reactRun },
  { at: AT.reactRun + 400, to: null },
  { at: AT.placeOrder - 500, to: PLACE_ORDER, down: AT.placeOrder },
  { at: AT.placeOrder + 300, to: RUN_CHECKS, down: AT.nodeRun },
  { at: AT.nodeRun + 400, to: null },
  { at: AT.deployClick - 500, to: DEPLOY_BUTTON, down: AT.deployClick },
  { at: AT.deployClick + 500, to: null },
];

function mouseAt(t: number): HeroFrame['mouse'] {
  let step = MOUSE[0];
  for (const s of MOUSE) if (t >= s.at) step = s;
  if (!step.to) return null;
  const down = step.down !== undefined && t >= step.down - 100 && t < step.down + 120;
  return { ...step.to, down };
}

/** The coach's pointer: out when it points at something; hidden while its caret types. */
function coachAt(t: number): Point | null {
  if (within(t, AT.htmlPoint[0], AT.htmlPoint[1])) return PREVIEW_HEADING;
  if (within(t, AT.replPoint[0], AT.replPoint[1])) {
    return { x: panelColX(5), y: panelLineY(3) + 6 };
  }
  if (typingNow(t, AT.coachTypeLog)) return null;
  if (within(t, AT.coachToConsole, AT.coachToConsole + 80)) return COACH_HOME;
  if (t < AT.coachToConsole || t >= AT.coachDone) return null;
  if (t >= AT.coachHome) return COACH_HOME;
  if (t >= AT.coachToString) return { x: panelColX(7), y: panelLineY(0) + 6 };
  if (t >= AT.coachTypeLog[0]) {
    return { x: colX(COACH_LOG.length + 1), y: lineY(PRICE_LINE + 1) + 6 };
  }
  if (t >= AT.coachToPrice) return { x: colX(BUG_PREFIX.length + 3) + 4, y: lineY(BUG_LINE) + 8 };
  return { x: panelColX(9), y: panelLineY(1) + 6 };
}

function chipAt(t: number, stage: StageId): { chip: CoachChip; coachIn: HeroFrame['coachIn'] } {
  const working = (where: 'editor' | 'panel', label: string) => ({
    chip: { state: 'working' as const, label },
    coachIn: where,
  });
  const plain = (state: ChipState, label: string) => ({ chip: { state, label }, coachIn: null });

  const lesson = lessonOf(stage);
  if (lesson && stepAt(t, lesson) === 'learn') {
    return working(stage === 'js' ? 'panel' : 'editor', 'Coach · teaching');
  }
  if (lesson && within(t, lesson.build, lesson.build + 1500)) return plain('yourTurn', 'Your turn');
  if (within(t, AT.tap, AT.coachToConsole)) {
    return plain('reading', 'Reading script.js and your console');
  }
  if (within(t, AT.coachToConsole, AT.coachToPrice)) {
    return working('panel', 'Coach · in the console');
  }
  if (within(t, AT.coachToPrice, AT.coachToString))
    return working('editor', 'Coach · in script.js');
  if (within(t, AT.coachToString, AT.coachHome)) return working('panel', 'Coach · in the console');
  if (within(t, AT.coachHome, AT.fixClose + 600)) return plain('yourTurn', 'Your turn');
  if (within(t, AT.twice, AT.coachQuiet)) return plain('talking', 'Coach');
  if (within(t, AT.review, AT.reviewDone)) return plain('talking', 'Coach · review');
  return plain('watching', 'Coach · watching');
}

/** The coach teaching, as a screencast instructor talks while typing. One line at a time. */
export const NARRATION = {
  htmlHeading: "Okay, every page starts with HTML. Let's give the shop a heading.",
  htmlProduct:
    'There, Nilaya shows up in the preview. Now one product: a name, a price and a button.',
  htmlElement:
    "Opening tag, words, closing tag. That's one element. Your turn: add the cotton throw.",
  css: "Now CSS. It decides how things look. I'll set the font and space out the heading. You lay out the products.",
  jsTotal:
    "Now JavaScript, so the cart can add up. I'll keep a running total in a variable, starting at zero.",
  jsAdd: "Then add the lamp's price to it.",
  jsSee: 'See? 1240. Your turn: make every Add to cart button do this.',
  react: "React builds the same shop from data. I'll bring in the pieces; you render the cards.",
  node: "A server keeps orders safe. I'll set up the imports; you save the order.",
} as const;

type NarrationId = keyof typeof NARRATION;

const NARRATION_TIMES: { id: NarrationId; from: number; to: number }[] = [
  { id: 'htmlHeading', from: 200, to: 1800 },
  { id: 'htmlProduct', from: 1800, to: 5100 },
  { id: 'htmlElement', from: 5100, to: AT.htmlBuild },
  { id: 'css', from: AT.css, to: AT.cssBuild },
  { id: 'jsTotal', from: AT.js + 100, to: 25300 },
  { id: 'jsAdd', from: 25300, to: 27600 },
  { id: 'jsSee', from: 27600, to: AT.jsBuild },
  { id: 'react', from: AT.react, to: AT.reactBuild },
  { id: 'node', from: AT.node, to: AT.nodeBuild },
];

/** The coach helping: review comments pinned to what they're about. Never the answer. */
export const COMMENTS = {
  glue: 'Look at your log: 01240, then 01240890. The prices are being glued together, not added.',
  tuesday:
    "You hit something like this on Tuesday, in the price list. Let's check what price really is.",
  ask: 'price is text, so + glues it on. On Tuesday, what turned text into a number?',
  twice: "That's the second time. I'll bring it back in Friday's two-minute review.",
  review: 'Quick one from your review. What does "5" + 3 give?',
} as const;

type CommentId = keyof typeof COMMENTS;

const COMMENT_TIMES: {
  id: CommentId;
  from: number;
  to: number;
  at: CommentAnchor;
  tag?: string;
}[] = [
  { id: 'glue', from: AT.glue, to: AT.coachToPrice, at: { kind: 'panel' } },
  {
    id: 'tuesday',
    from: AT.tuesday,
    to: AT.coachTypeLog[0],
    at: { kind: 'line', line: BUG_LINE },
    tag: 'From your price list, Tue',
  },
  { id: 'ask', from: AT.ask, to: AT.coachHome + 300, at: { kind: 'panel' } },
  {
    id: 'twice',
    from: AT.twice,
    to: AT.coachQuiet,
    at: { kind: 'chip' },
    tag: 'Added to Friday review',
  },
];

function commentAt(t: number): CoachComment | null {
  const c = COMMENT_TIMES.find((x) => within(t, x.from, x.to));
  return c ? { id: c.id, text: COMMENTS[c.id], tag: c.tag, at: c.at } : null;
}

function lessonFrames(t: number, stage: StageId) {
  const lesson = lessonOf(stage);
  if (!lesson) return { stepper: null, task: null, checks: null, runPressed: false };
  const step = stepAt(t, lesson);
  const done = lesson.ticks.filter((at) => t >= at).length;
  const label = PATH.find((p) => p.id === stage)?.label ?? '';
  return {
    stepper: {
      lesson: label,
      step,
      helping: stage === 'js' && within(t, AT.tap, AT.fixClose + 600),
      passed: done === lesson.checks.length,
    },
    task: within(t, lesson.build, lesson.build + 2600)
      ? { text: lesson.task, checks: lesson.checks }
      : null,
    checks:
      t >= lesson.run + 100 && (stage !== 'js' || t < AT.twice)
        ? { checks: lesson.checks, done }
        : null,
    runPressed: within(t, lesson.run - 100, lesson.run + 160),
  };
}

export function heroFrame(t: number): HeroFrame {
  const stage = stageAt(t);
  const { file, lines, caret } = editorAt(t, stage);
  const subtitle = NARRATION_TIMES.find((n) => within(t, n.from, n.to));
  return {
    stage,
    ...lessonFrames(t, stage),
    explorer: explorerAt(t, stage),
    file,
    toast: within(t, AT.react, AT.react + 1800)
      ? 'New project: the shop in React'
      : within(t, AT.node, AT.node + 1800)
        ? 'New project: a Node + MongoDB server'
        : null,
    lines,
    caret,
    panel: panelAt(t, stage),
    preview: previewAt(t, stage),
    mouse: mouseAt(t),
    coach: coachAt(t),
    ...chipAt(t, stage),
    chipPressed: within(t, AT.tap - 100, AT.tap + 250),
    subtitle: subtitle ? { id: subtitle.id, text: NARRATION[subtitle.id] } : null,
    comment: commentAt(t),
    review: within(t, AT.review, AT.reviewDone) ? { answered: t >= AT.answer } : null,
    deploy: within(t, AT.deployClick + 100, AT.deployClose)
      ? { done: AT.deploySteps.filter((at) => t >= at).length, live: t >= AT.live }
      : null,
    deployPressed: within(t, AT.deployClick - 100, AT.deployClick + 160),
  };
}

/** The phone keeps the coach's help lines that make sense without the code beside them. */
export const PHONE_COMMENTS: CommentId[] = ['glue', 'tuesday', 'twice'];

/** Every line the coach speaks, for scripts/tour-voice.mjs. */
export const CAPTIONS: Record<NarrationId | CommentId, string> = { ...NARRATION, ...COMMENTS };
