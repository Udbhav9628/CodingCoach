import type { IntroFile } from '../../types';
import { QUIZME_SAMPLE } from '../../constants';
import { MAKE_QUIZ_FORM_PIECES, MAKE_QUIZ_WORDS } from './makeQuizScreen';

const [TITLE, NAME] = MAKE_QUIZ_FORM_PIECES.fields;

// The scratch code the course intro opens on the lesson screen: QuizMe's Make a quiz form, the piece Capstone 1
// builds, cut down to be short enough to read. It is real code the preview runs, and it is gone once lesson 1
// starts. Every line a step points at or types into must match these exactly.

/** Riya's notes: 157 characters, between the old minimum (120) and the new one (200), so the learner's change
 *  turns her notes from enough to too short. */
const SHORT_NOTES =
  'Normalization removes repeated data. 1NF: one value in each cell. 2NF: no partial dependency on a key. 3NF: no transitive dependency between non-key columns.';
/** Enough notes for any minimum, so only the bug stops Generate. */
const LONG_NOTES = `${SHORT_NOTES} ACID: Atomicity, Consistency, Isolation and Durability keep every transaction safe.`;

const html = (notes: string): IntroFile => ({
  name: 'index.html',
  language: 'html',
  content: `<main class="page">
  <h1>${MAKE_QUIZ_WORDS.heading}</h1>
  <p class="sub">${MAKE_QUIZ_WORDS.sub}</p>
  <form class="card">
    <div class="fields">
      <label>${TITLE} <input id="title" value="${QUIZME_SAMPLE.title}"></label>
      <label>${NAME} <input id="maker" value="${QUIZME_SAMPLE.maker}"></label>
    </div>
    <textarea id="notes" rows="5">${notes}</textarea>
    <div class="bar">
      <span id="count"></span>
      <button type="button" id="generate">${MAKE_QUIZ_FORM_PIECES.generate}</button>
    </div>
  </form>
  <p class="error" id="error"></p>
</main>
`,
});

const CSS: IntroFile = {
  name: 'styles.css',
  language: 'css',
  content: `body { margin: 0; font-family: system-ui, sans-serif; background: #f4f4f2; color: #0a0a0a; }
.page { max-width: 560px; margin: 0 auto; padding: 32px 20px; text-align: center; }
h1 { margin: 0; font-size: 32px; letter-spacing: -0.03em; }
.sub { margin: 8px 0 22px; color: #525252; }
.card { padding: 8px; border-radius: 20px; background: #fff; text-align: left; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.04), 0 16px 40px rgba(0, 0, 0, 0.06); }
.fields { display: flex; gap: 8px; }
label { flex: 1; display: flex; align-items: center; gap: 10px; height: 46px; padding: 0 14px; border-radius: 12px; background: #f4f4f2; font-size: 13px; color: #737373; white-space: nowrap; }
input { flex: 1; min-width: 0; border: 0; background: transparent; font: inherit; font-size: 15px; font-weight: 500; color: #0a0a0a; outline: none; }
textarea { display: block; box-sizing: border-box; width: 100%; padding: 14px; border: 0; resize: none; font: inherit; font-size: 15px; line-height: 1.6; color: #262626; outline: none; }
.bar { display: flex; align-items: center; justify-content: space-between; padding: 8px 8px 8px 14px; border-top: 1px solid #f0f0f0; }
#count { font-family: ui-monospace, monospace; font-size: 13px; color: #737373; }
#count.short { color: #ff5a1f; font-weight: 600; }
button { padding: 12px 20px; border: 0; border-radius: 999px; background: #0a0a0a; color: #fff; font: inherit; font-size: 15px; font-weight: 600; }
.error { min-height: 20px; margin: 16px 0 0; color: #ff5a1f; font-weight: 600; }
`,
};

const count = (min: number) => `// Notes shorter than this are too little for a good quiz.
const minNotes = ${min};

const notes = document.getElementById("notes");
const count = document.getElementById("count");

// Under the notes box: how many characters there are, and how many are needed.
function showCount() {
  count.textContent = notes.value.length + " / " + minNotes + " characters";
  count.className = notes.value.length < minNotes ? "short" : "";
}
showCount();
notes.addEventListener("input", showCount);
`;

/** The title check, with `sign` comparing the title: the bug is "!==", the fix "===". */
const generate = (sign: '!==' | '===') => `${count(200)}
const title = document.getElementById("title");
const maker = document.getElementById("maker");
const error = document.getElementById("error");
const generate = document.getElementById("generate");

// Generate checks the form, top to bottom, and shows the first problem.
generate.addEventListener("click", () => {
  if (title.value ${sign} "") {
    error.textContent = "Give your quiz a title.";
  } else if (maker.value === "") {
    error.textContent = "Add your name.";
  } else if (notes.value.length < minNotes) {
    error.textContent = "Paste more notes.";
  } else {
    error.textContent = "";
    generate.textContent = "${MAKE_QUIZ_FORM_PIECES.writing}";
  }
});
`;

const js = (content: string): IntroFile => ({ name: 'script.js', language: 'javascript', content });

/** The count under the notes, as the coach writes it into the empty script. */
export const INTRO_COUNT_CODE = count(120);

/** The form with an empty script: the coach writes the count, then raises its minimum from 120 to 200. */
export const INTRO_FORM_FILES: IntroFile[] = [html(SHORT_NOTES), CSS, js('')];

/** The form with Generate wired up, and a bug that throws no error: the title check is the wrong way round. */
export const INTRO_STUCK_FILES: IntroFile[] = [html(LONG_NOTES), CSS, js(generate('!=='))];

/** The same form once the learner has fixed the title check. */
export const INTRO_FIXED_FILES: IntroFile[] = [html(LONG_NOTES), CSS, js(generate('==='))];
