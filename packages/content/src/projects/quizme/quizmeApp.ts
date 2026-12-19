// The finished QuizMe app the course builds, all sample data. One document with hash views, because the
// preview renders a single HTML file. The intro switches views by posting `{ __intro: 'view' }`; the learner
// can also click through it.

import { QUIZME_TARGETS } from './quizmeTargets';
import {
  MAKE_QUIZ_ABOVE_FORM,
  MAKE_QUIZ_FORM_HTML,
  MAKE_QUIZ_FORM_PIECES,
  MAKE_QUIZ_TIP,
} from './makeQuizScreen';
import { RESULT_CARD_HTML } from './resultCard';
import { QUIZME_DOMAIN, QUIZME_NAME, QUIZME_SAMPLE } from '../../constants';

/** How the app behaves, in the words the coach reads, kept beside the code it describes. Generate doesn't call
 *  an AI here: the sample always writes the same DBMS questions, so the coach's demos play the same way. */
export const QUIZME_RULES = [
  'A student pastes their notes, and QuizMe turns them into a quiz. They send one link to their class group, friends play it on their phones, and everyone lands on a leaderboard.',
  "Make a quiz needs a title, the maker's name, and at least 120 characters of notes. It writes 5 or 10 questions, each with four options and one right answer.",
  'In this sample, Generate always writes the same DBMS questions, whatever notes are pasted. In the real app, the notes go to an AI, which writes questions from them.',
  'Before publishing, the maker can edit a question (its words, its options and which one is right), delete it, or regenerate them all. Publish gives the quiz a link.',
  "In this sample, Share on WhatsApp opens a made-up class group chat (CSE 2nd year), the way Riya's friends see it: her message with the quiz link. Tapping the link opens the quiz as a friend would.",
  'A player opens the link, types their name, and answers one question at a time. The answers are shown only at the end.',
  'The score is how many they got right. The rank counts the players with a higher score; a player who ties goes below the ones who played first. The result says how far they are behind the next player up.',
  'A newly published quiz has nobody on its leaderboard yet. The sample quiz, DBMS Unit 3 by Riya, already has 23 players.',
];

/** The sample quiz's questions. `answer` is the index of the right option. */
const QUESTIONS = [
  {
    q: 'Which normal form removes partial dependency?',
    options: ['1NF', '2NF', '3NF', 'BCNF'],
    answer: 1,
  },
  {
    q: 'What does the "A" in ACID stand for?',
    options: ['Atomicity', 'Availability', 'Accuracy', 'Authorization'],
    answer: 0,
  },
  {
    q: 'Which SQL command removes all rows but keeps the table?',
    options: ['DELETE TABLE', 'DROP', 'TRUNCATE', 'REMOVE'],
    answer: 2,
  },
  {
    q: 'In 1NF, every column must hold…',
    options: ['Unique values', 'Atomic values', 'Numbers only', 'A primary key'],
    answer: 1,
  },
  {
    q: '3NF removes which kind of dependency?',
    options: ['Partial', 'Transitive', 'Multivalued', 'Join'],
    answer: 1,
  },
  {
    q: 'Which ACID property means a saved change survives a crash?',
    options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
    answer: 3,
  },
  {
    q: 'Which command removes the whole table, structure and all?',
    options: ['TRUNCATE', 'DELETE', 'DROP', 'ALTER'],
    answer: 2,
  },
  {
    q: "Which ACID property keeps transactions from seeing each other's half-done work?",
    options: ['Isolation', 'Durability', 'Atomicity', 'Consistency'],
    answer: 0,
  },
  {
    q: 'A primary key made of two or more columns is called a…',
    options: ['Foreign key', 'Composite key', 'Candidate key', 'Super key'],
    answer: 1,
  },
  {
    q: 'Normalization mainly reduces…',
    options: ['Speed', 'Redundancy', 'Security', 'Indexes'],
    answer: 1,
  },
];

/** Riya's DBMS notes, the sample the create form starts with and the intro pastes in. */
export const NOTES = `Normalization is the process of organizing data to reduce redundancy. 1NF: every column holds atomic values. 2NF: in 1NF and no partial dependency on a composite key (a primary key made of two or more columns). 3NF: in 2NF and no transitive dependency.

ACID properties: Atomicity (all or nothing), Consistency, Isolation (transactions don't see each other's half-done work), Durability (a saved change survives a crash).

TRUNCATE removes all rows but keeps the table structure. DROP removes the whole table.`;

/** Who already played the sample quiz, in the order they played. */
const PLAYERS = [
  ['Priya', 9],
  ['Rahul', 8],
  ['Sana', 8],
  ['Riya', 6],
  ['Karan', 6],
  ['Neha', 6],
  ['Arjun', 6],
  ['Ishita', 5],
  ['Vivek', 5],
  ['Meera', 5],
  ['Rohan', 5],
  ['Ananya', 4],
  ['Dev', 4],
  ['Kavya', 4],
  ['Siddharth', 4],
  ['Pooja', 3],
  ['Tanvi', 3],
  ['Yash', 3],
  ['Nikhil', 2],
  ['Zoya', 2],
  ['Harsh', 2],
  ['Diya', 1],
  ['Om', 1],
].map(([name, score]) => ({ name: name as string, score: score as number }));

/** The sample player's answers: 7 of 10 right. */
const AMAN = [1, 1, 2, 1, 0, 3, 2, 0, 1, 0];

/** The links in the app's top bar. */
export const QUIZME_TOP_LINKS = { sample: 'Try a sample', make: 'Make a quiz' };

/** The top of the home page. Lesson 1 tags these same words while it teaches, so they stay the app's own. */
export const QUIZME_HERO = {
  title: 'Your notes, turned into a quiz.',
  soft: 'Then challenge your class.',
  sub: 'Paste a unit, get 10 questions in seconds, and send one link to your class group.',
};

const HTML = `<!DOCTYPE html>
<html>
  <head>
    <title>${QUIZME_NAME}</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <header class="top">
      <a class="brand" href="#home" data-nav="home">quizme<span class="dot"></span></a>
      <span class="chip mono" id="stepChip" hidden></span>
      <nav class="top__links" id="topLinks">
        <a class="top__link" href="#play" data-nav="play">${QUIZME_TOP_LINKS.sample}</a>
        <a class="btn btn--dark btn--sm" href="#create" data-nav="create">${QUIZME_TOP_LINKS.make}</a>
      </nav>
    </header>

    <main>
      <section class="view" id="view-home">
        <div class="hero" id="hero">
          <span class="pill"><span class="dot"></span>Free for students</span>
          <h1 class="hero__title">${QUIZME_HERO.title} <span class="soft">${QUIZME_HERO.soft}</span></h1>
          <p class="hero__sub">${QUIZME_HERO.sub}</p>
          <div class="row-gap">
            <a class="btn btn--dark" id="heroMake" href="#create">${QUIZME_TOP_LINKS.make} →</a>
            <a class="btn btn--light" id="heroSample" href="#play">Try a sample quiz</a>
          </div>
        </div>

        <div class="card how" id="howItWorks">
          <div class="how__inner">
            <div class="how__col">
              <span class="mono label">01 · Notes</span>
              <div class="card how__box how__notes"><b>Normalization</b> organizes data to reduce redundancy. 2NF: no partial dependency on a composite key. 3NF: no transitive dependency…<br /><br /><b>ACID</b>: Atomicity, Consistency, Isolation, Durability.</div>
            </div>
            <div class="how__col how__col--wide">
              <span class="mono label">02 · Quiz</span>
              <div class="card how__box">
                <div class="segs"><i class="seg seg--done"></i><i class="seg seg--done"></i><i class="seg seg--now"></i><i class="seg"></i><i class="seg"></i></div>
                <p class="how__q">What does the "A" in ACID stand for?</p>
                <div class="chipline chipline--on"><span class="mono">A</span>Atomicity</div>
                <div class="chipline"><span class="mono">B</span>Availability</div>
                <div class="chipline"><span class="mono">C</span>Accuracy</div>
              </div>
            </div>
            <div class="how__col">
              <span class="mono label">03 · Leaderboard</span>
              <div class="card how__box how__board">
                <div class="who"><span class="av">P</span><span class="grow">Priya</span><span class="mono">9/10</span></div>
                <div class="who"><span class="av">R</span><span class="grow">Rahul</span><span class="mono">8/10</span></div>
                <div class="who"><span class="av">S</span><span class="grow">Sana</span><span class="mono">8/10</span></div>
                <div class="who who--you"><span class="av av--dark">A</span><span class="grow">Aman (you)</span><span class="mono">7/10</span></div>
              </div>
            </div>
          </div>
        </div>

        <div class="features" id="features">
          <div class="card feature">
            <div class="toggle toggle--still"><span>5</span><span class="on">10 questions</span></div>
            <h3>Ready in seconds</h3>
            <p>AI reads your notes and writes the questions. Fix anything before you publish.</p>
          </div>
          <div class="card feature">
            <div class="chip mono">${QUIZME_DOMAIN}/quiz/abc123</div>
            <h3>One link, no sign-up</h3>
            <p>Drop it in your class WhatsApp group. Friends open it and play.</p>
          </div>
          <div class="card feature">
            <div class="stack-av"><span class="av">P</span><span class="av">R</span><span class="av">S</span><span class="av av--dark">+21</span></div>
            <h3>See who's on top</h3>
            <p>Every player lands on the leaderboard. Someone will want a rematch.</p>
          </div>
        </div>

        <div class="cta">
          <h2>Exam on Monday?<br /><span class="soft">Make it a game.</span></h2>
          <a class="btn btn--dark" href="#create">${QUIZME_TOP_LINKS.make}</a>
        </div>
        <footer class="foot"><span>Made by you</span><span class="mono">Next.js · Supabase · OpenAI</span></footer>
      </section>

      <section class="view" id="view-create">
        <div class="narrow">
          ${MAKE_QUIZ_ABOVE_FORM}
          ${MAKE_QUIZ_FORM_HTML}
          <p class="error center" id="createError" hidden></p>
          ${MAKE_QUIZ_TIP}
        </div>
      </section>

      <section class="view" id="view-review">
        <div class="narrow narrow--wide">
          <h1 class="page-title" id="reviewTitle"></h1>
          <div class="row-gap tags"><span class="tag" id="reviewCount"></span><span class="tag" id="reviewBy"></span></div>
          <div class="qlist" id="questionList"></div>
        </div>
        <div class="dock">
          <div class="card dock__bar">
            <span class="muted" id="readyCount"></span>
            <button class="btn btn--light" id="regenerateBtn" type="button">Regenerate</button>
            <button class="btn btn--dark" id="publishBtn" type="button">Publish</button>
          </div>
        </div>
      </section>

      <section class="view" id="view-published">
        <div class="narrow narrow--sm">
          <div class="card done">
            <div class="done__tick"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></div>
            <h1 class="page-title center">Your quiz is live</h1>
            <p class="sub center" id="publishedMeta"></p>
            <label class="linkbox"><span class="sr">Quiz link</span><input class="mono" id="quizLink" readonly /><button id="copyBtn" type="button">Copy</button></label>
            <a class="btn btn--dark btn--block" id="whatsappBtn" href="#chat">Share on WhatsApp</a>
            <a class="btn btn--light btn--block" id="takeItBtn" href="#play">Take it yourself</a>
          </div>
          <p class="muted small center">No account means no way back to this quiz, so save the link. <a class="link" href="#create">Make another</a></p>
        </div>
      </section>

      <section class="view" id="view-chat">
        <div class="chat">
          <div class="chat__head">
            <span class="chat__back" aria-hidden="true">‹</span>
            <span class="chat__av">CSE</span>
            <div class="grow"><b>CSE 2nd year</b><p>Riya, Aman, Priya and 61 others</p></div>
            <span class="chat__icons" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg></span>
          </div>
          <div class="chat__body">
            <p class="chat__day">Today</p>
            <p class="bubble"><b style="color:#7c3aed">Priya</b>DBMS exam on Monday. Is anyone revising?<span class="bubble__time">7:41 pm</span></p>
            <p class="bubble bubble--out">Same. Haven't started yet.<span class="bubble__time">7:42 pm ✓✓</span></p>
            <div class="bubble" id="chatMessage">
              <b id="chatFrom" style="color:#c2410c"></b>
              <a class="chat__link" id="chatLink" href="#play">
                <span class="chat__thumb">quizme<span class="chat__dot"></span></span>
                <span class="chat__meta"><b id="chatTitle"></b><span class="muted small" id="chatAbout"></span><span class="mono" id="chatUrl"></span></span>
              </a>
              I made a quiz from my notes. Try it!<span class="bubble__time">7:45 pm</span>
            </div>
          </div>
          <div class="chat__bar" aria-hidden="true"><span class="chat__input">Message</span><span class="chat__send">➤</span></div>
        </div>
      </section>

      <section class="view" id="view-play">
        <div class="phone phone--split">
          <div class="col">
            <div class="card pad first">
              <p class="by"><span class="av av--dark" id="challengerAv"></span><span id="challenger"></span></p>
              <h1 class="quiz-name" id="playTitle"></h1>
              <div class="row-gap"><span class="tag tag--grey" id="playCount"></span><span class="tag tag--grey" id="playedCount"></span></div>
            </div>
            <label class="name-field third">Your name <input id="playerName" /></label>
            <p class="error third" id="playError" hidden></p>
            <button class="btn btn--dark btn--block third" id="startBtn" type="button">Start quiz →</button>
          </div>
          <div class="col">
            <div class="card board second" id="topScores"></div>
          </div>
        </div>
      </section>

      <section class="view" id="view-question">
        <div class="phone">
          <div class="qbar">
            <a class="round" id="quitBtn" href="#play" aria-label="Quit quiz">✕</a>
            <div class="segs grow" id="progress"></div>
            <span class="mono small" id="qCount"></span>
          </div>
          <h1 class="qtext" id="questionText"></h1>
          <div class="options" id="options" role="radiogroup" aria-label="Answer options"></div>
          <button class="btn btn--dark btn--block" id="nextBtn" type="button">Next →</button>
          <p class="muted small center">Answers are shown at the end</p>
        </div>
      </section>

      <section class="view" id="view-result">
        <div class="phone phone--split">
          <div class="col">
            ${RESULT_CARD_HTML}
            <section class="card board third">
              <h2 class="board__head">Your answers</h2>
              <div id="answers"></div>
              <button class="link more" id="showAll" type="button"></button>
            </section>
          </div>
          <div class="col">
            <section class="card board second" id="leaderboard"></section>
            <a class="card make-own fourth" id="makeOwn" href="#create"><span><b>Make your own quiz</b><small>Challenge your friends back</small></span>→</a>
          </div>
        </div>
      </section>
    </main>

    <script src="script.js"></script>
  </body>
</html>
`;

/** The app's own colours, for a drawing of one of its screens (the course intro's scenes and Lesson 1's animation of the Make a quiz page). */
export const QUIZME_COLORS = {
  ink: '#0a0a0a',
  soft: '#525252',
  muted: '#737373',
  faint: '#a3a3a3',
  line: '#e5e5e5',
  /** The light grey inside the form's fields and the 5 / 10 toggle. */
  fill: '#f5f5f5',
  bg: '#f4f4f2',
  accent: '#ff5a1f',
  good: '#15803d',
  bad: '#b91c1c',
  nudge: '#d4d4d4',
};

const CSS = `:root { --ink: ${QUIZME_COLORS.ink}; --soft: ${QUIZME_COLORS.soft}; --muted: ${QUIZME_COLORS.muted}; --faint: ${QUIZME_COLORS.faint}; --line: ${QUIZME_COLORS.line}; --fill: ${QUIZME_COLORS.fill}; --bg: ${QUIZME_COLORS.bg}; --accent: ${QUIZME_COLORS.accent}; --good: ${QUIZME_COLORS.good}; --good-bg: #ecfdf3; --bad: ${QUIZME_COLORS.bad}; --bad-bg: #fef2f2; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 15px/1.5 Geist, system-ui, -apple-system, sans-serif; -webkit-font-smoothing: antialiased; }
a { color: inherit; text-decoration: none; }
button { font: inherit; color: inherit; cursor: pointer; }
.mono { font-family: "Geist Mono", ui-monospace, monospace; }
.muted { color: var(--muted); }
.small { font-size: 13px; }
.center { text-align: center; }
.grow { flex: 1; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--accent); }
.soft { color: var(--faint); }
.row-gap { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.card { background: #fff; border-radius: 24px; box-shadow: 0 0 0 1px rgba(0,0,0,.04), 0 2px 4px rgba(0,0,0,.03), 0 16px 40px rgba(0,0,0,.06); }
.pad { padding: 22px; }

.top { max-width: 1200px; margin: 0 auto; padding: 0 clamp(16px, 3vw, 32px); height: 72px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.brand { display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: 18px; letter-spacing: -.03em; }
.top__links { display: flex; align-items: center; gap: 18px; }
.top__link { color: var(--soft); }
.top__link:hover { color: var(--ink); }
.chip { background: #fff; border-radius: 999px; padding: 6px 12px; font-size: 12px; color: var(--muted); box-shadow: 0 0 0 1px rgba(0,0,0,.06); }
main { padding: 0 clamp(16px, 3vw, 32px) 64px; }
.view { display: none; }
.view.on { display: block; }

.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 48px; padding: 0 24px; border: 0; border-radius: 999px; font-size: 15px; font-weight: 500; transition: background .12s; }
.btn--dark { background: var(--ink); color: #fff; }
.btn--dark:hover { background: #262626; }
.btn--light { background: #fff; color: var(--ink); box-shadow: inset 0 0 0 1px var(--line); }
.btn--sm { height: 40px; padding: 0 18px; }
.btn--block { display: flex; width: 100%; height: 56px; margin-top: 10px; }
.btn:disabled { opacity: .4; cursor: default; }
.link { color: var(--ink); text-decoration: underline; background: none; border: 0; padding: 0; }
.error { margin: 12px 0 0; color: var(--bad); font-weight: 500; }

.hero { max-width: 960px; margin: 0 auto; padding: clamp(40px, 7vw, 96px) 8px clamp(32px, 4vw, 56px); display: flex; flex-direction: column; align-items: center; gap: 22px; text-align: center; }
.pill { display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px; border-radius: 999px; background: #fff; font-size: 13px; font-weight: 500; box-shadow: 0 0 0 1px rgba(0,0,0,.05); }
.hero__title { margin: 0; font-size: clamp(38px, 6vw, 80px); line-height: 1; letter-spacing: -.05em; }
.hero__sub { margin: 0; max-width: 560px; font-size: clamp(16px, 1.5vw, 20px); color: var(--soft); }
.how { max-width: 1200px; margin: 0 auto; padding: 12px; }
.how__inner { display: flex; flex-wrap: wrap; gap: 20px; padding: 24px; border-radius: 16px; background: #fafafa; }
.how__col { flex: 1 1 240px; display: flex; flex-direction: column; gap: 12px; }
.how__col--wide { flex: 1.3 1 300px; }
.label { font-size: 12px; color: var(--muted); }
.how__box { flex: 1; border-radius: 16px; padding: 18px; }
.how__notes { font-size: 14px; line-height: 1.7; color: var(--soft); }
.how__notes b { color: var(--ink); }
.how__q { margin: 12px 0; font-size: 17px; font-weight: 600; letter-spacing: -.02em; }
.chipline { display: flex; gap: 10px; margin-top: 8px; padding: 11px 14px; border-radius: 12px; background: var(--fill); font-size: 14px; }
.chipline .mono { color: var(--muted); }
.chipline--on { background: var(--ink); color: #fff; }
.how__board { padding: 10px; }
.who { display: flex; align-items: center; gap: 10px; padding: 9px 10px; font-size: 14px; border-radius: 12px; }
.who--you { background: var(--fill); font-weight: 600; }
.av { width: 30px; height: 30px; border-radius: 50%; background: #ececec; color: #404040; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex-shrink: 0; }
.av--dark { background: var(--ink); color: #fff; }
.features { max-width: 1200px; margin: 0 auto; padding-top: clamp(40px, 6vw, 80px); display: flex; flex-wrap: wrap; gap: 16px; }
.feature { flex: 1 1 280px; padding: 26px; display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
.feature h3 { margin: 12px 0 0; font-size: 19px; letter-spacing: -.02em; }
.feature p { margin: 0; color: var(--soft); }
.stack-av { display: flex; }
.stack-av .av { width: 36px; height: 36px; border: 3px solid #fff; margin-left: -10px; }
.stack-av .av:first-child { margin-left: 0; }
.cta { padding: clamp(56px, 8vw, 112px) 0 clamp(40px, 6vw, 80px); display: flex; flex-direction: column; align-items: center; gap: 22px; text-align: center; }
.cta h2 { margin: 0; font-size: clamp(32px, 4.5vw, 56px); line-height: 1.05; letter-spacing: -.045em; }
.foot { max-width: 1200px; margin: 0 auto; padding: 22px 0 8px; border-top: 1px solid var(--line); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; font-size: 14px; color: var(--muted); }

.toggle { display: inline-flex; gap: 2px; padding: 4px; border-radius: 999px; background: var(--fill); }
.toggle button, .toggle span { height: 36px; padding: 0 16px; border: 0; border-radius: 999px; background: transparent; font-size: 14px; color: var(--muted); display: inline-flex; align-items: center; }
.toggle .on { background: #fff; color: var(--ink); font-weight: 500; box-shadow: 0 1px 3px rgba(0,0,0,.12); }

.narrow { max-width: 820px; margin: 0 auto; padding-top: clamp(16px, 3vw, 40px); }
.narrow--sm { max-width: 560px; }
.narrow--wide { max-width: 1200px; }
.page-title { margin: 0; font-size: clamp(30px, 4vw, 52px); line-height: 1.05; letter-spacing: -.045em; }
.sub { margin: 10px 0 28px; font-size: clamp(15px, 1.4vw, 18px); color: var(--soft); }
.form { padding: 10px; }
.form__fields { display: flex; flex-wrap: wrap; gap: 8px; }
.fld { flex: 1 1 200px; display: flex; align-items: center; gap: 12px; height: 52px; padding: 0 16px; border-radius: 14px; background: var(--fill); font-size: 13px; color: var(--muted); white-space: nowrap; }
.fld input { flex: 1; min-width: 0; border: 0; background: transparent; font: inherit; font-size: 15px; font-weight: 500; color: var(--ink); outline: none; }
.notes { display: block; padding: 16px 16px 8px; }
.notes textarea { display: block; width: 100%; min-height: 200px; max-height: 60vh; border: 0; padding: 0; resize: none; background: transparent; font: inherit; font-size: 15px; line-height: 1.7; color: #262626; outline: none; }
.form__bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 8px 8px 12px; border-top: 1px solid #f0f0f0; }

.tags { margin: 14px 0 24px; }
.tag { padding: 6px 12px; border-radius: 999px; background: #fff; font-size: 13px; box-shadow: 0 0 0 1px rgba(0,0,0,.06); }
.tag--grey { background: var(--fill); box-shadow: none; }
.qlist { display: flex; flex-direction: column; gap: 14px; }
.q { padding: 20px 20px 22px; }
.q--editing { box-shadow: 0 0 0 2px var(--ink), 0 16px 40px rgba(0,0,0,.08); }
.q__head { display: flex; align-items: center; gap: 14px; }
.q__num { width: 32px; height: 32px; border-radius: 50%; background: var(--fill); color: var(--soft); display: flex; align-items: center; justify-content: center; font-size: 12px; flex-shrink: 0; }
.q--editing .q__num { background: var(--ink); color: #fff; }
.q__text { flex: 1; margin: 0; font-size: 17px; font-weight: 600; letter-spacing: -.015em; }
.icon { width: 40px; height: 40px; border: 0; border-radius: 50%; background: transparent; color: var(--muted); display: flex; align-items: center; justify-content: center; }
.icon:hover { background: var(--fill); color: var(--ink); }
.q__opts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 14px; padding-left: 46px; }
.opt { padding: 11px 14px; border-radius: 12px; background: var(--fill); }
.opt--ok { background: var(--good-bg); color: #166534; font-weight: 500; }
.edit { display: flex; flex-direction: column; gap: 10px; margin-top: 14px; padding-left: 46px; }
.edit input[type="text"] { width: 100%; height: 44px; padding: 0 14px; border: 0; border-radius: 12px; background: var(--fill); font: inherit; outline: none; }
.edit__opts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.edit__opts label { display: flex; align-items: center; gap: 10px; }
.edit__hint { margin: 4px 0 0; font-size: 13px; color: var(--muted); }
.dock { position: sticky; bottom: 20px; display: flex; justify-content: center; padding-top: 24px; }
.dock__bar { display: flex; align-items: center; gap: 14px; padding: 8px 8px 8px 22px; border-radius: 999px; }

.done { padding: 36px; display: flex; flex-direction: column; align-items: center; }
.done .page-title { font-size: 38px; margin-top: 14px; }
.done__tick { width: 56px; height: 56px; border-radius: 50%; background: var(--good-bg); color: var(--good); display: flex; align-items: center; justify-content: center; }
.linkbox { width: 100%; display: flex; align-items: center; gap: 8px; margin-bottom: 8px; padding: 6px 6px 6px 20px; border-radius: 999px; background: var(--fill); }
.linkbox input { flex: 1; min-width: 0; border: 0; background: transparent; font-size: 14px; outline: none; }
.linkbox button { height: 40px; padding: 0 18px; border: 0; border-radius: 999px; background: #fff; font-size: 14px; font-weight: 500; box-shadow: 0 1px 3px rgba(0,0,0,.12); }

/* The class group chat the link is shared in, on a friend's phone: a familiar chat app's layout in our own
   colours, phone-sized on any screen. */
.chat { max-width: 400px; height: 640px; margin: 12px auto 0; display: flex; flex-direction: column; border-radius: 28px; overflow: hidden; background: #f1ede6; box-shadow: 0 0 0 1px rgba(0,0,0,.06), 0 24px 60px rgba(0,0,0,.12); }
.chat__head { display: flex; align-items: center; gap: 10px; padding: 14px; background: #1c1f22; color: #fff; }
.chat__head p { margin: 2px 0 0; font-size: 12px; color: rgba(255,255,255,.65); }
.chat__back { font-size: 28px; line-height: 1; }
.chat__av { width: 38px; height: 38px; flex-shrink: 0; border-radius: 50%; background: var(--accent); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; }
.chat__icons { display: flex; gap: 16px; opacity: .85; }
.chat__body { flex: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 8px; padding: 14px 14px 10px 18px; background-color: #f1ede6; background-image: radial-gradient(rgba(0,0,0,.06) 1px, transparent 1px); background-size: 16px 16px; overflow: hidden; }
.chat__day { align-self: center; margin: 0 0 6px; padding: 4px 10px; border-radius: 8px; background: #fff; font-size: 12px; color: var(--muted); }
.bubble { position: relative; max-width: 82%; margin: 0; padding: 7px 10px 20px; border-radius: 0 12px 12px 12px; background: #fff; font-size: 14.5px; line-height: 1.4; box-shadow: 0 1px 1px rgba(0,0,0,.08); }
.bubble::before { content: ""; position: absolute; top: 0; left: -8px; border-style: solid; border-width: 0 8px 9px 0; border-color: transparent #fff transparent transparent; }
.bubble > b { display: block; margin-bottom: 2px; font-size: 13px; }
.bubble__time { position: absolute; right: 9px; bottom: 4px; font-size: 11px; color: var(--muted); }
.bubble--out { align-self: flex-end; border-radius: 12px 0 12px 12px; background: #ffe6d9; }
.bubble--out::before { left: auto; right: -8px; border-width: 0 0 9px 8px; border-color: transparent transparent transparent #ffe6d9; }
.chat__link { display: block; margin: 4px 0 6px; border-radius: 8px; overflow: hidden; background: #f6f6f4; color: var(--ink); text-decoration: none; }
.chat__thumb { display: flex; align-items: center; justify-content: center; gap: 3px; height: 84px; background: var(--ink); color: #fff; font-size: 22px; font-weight: 700; letter-spacing: -.02em; }
.chat__dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); align-self: flex-end; margin-bottom: 30px; }
.chat__meta { display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; }
.chat__meta .mono { font-size: 12px; color: var(--accent); }
.chat__bar { display: flex; align-items: center; gap: 8px; padding: 8px 10px 12px; }
.chat__input { flex: 1; padding: 10px 16px; border-radius: 999px; background: #fff; color: var(--muted); font-size: 14px; }
.chat__send { width: 40px; height: 40px; border-radius: 50%; background: #1c1f22; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 14px; }
.phone { max-width: 480px; margin: 0 auto; padding-top: 12px; display: flex; flex-direction: column; gap: 12px; }
/* On a phone the two columns melt into one list, in the order a player reads it; side by side once there is room. */
.col { display: contents; }
.first { order: 1; }
.second { order: 2; }
.third { order: 3; }
.fourth { order: 4; }
.by { margin: 0 0 14px; display: flex; align-items: center; gap: 10px; font-size: 14px; color: var(--soft); }
.by b { color: var(--ink); }
.quiz-name { margin: 0 0 14px; font-size: 36px; line-height: 1; letter-spacing: -.045em; }
.board { padding: 8px; }
.board__head { margin: 0; padding: 10px 10px 4px; font-size: 13px; font-weight: 400; color: var(--muted); }
.rank-n { width: 16px; color: var(--faint); font-size: 13px; }
.who--you .rank-n { color: var(--ink); }
.empty { padding: 10px; color: var(--muted); font-size: 14px; }
.name-field { display: flex; align-items: center; gap: 12px; height: 58px; margin-top: auto; padding: 0 18px; border-radius: 18px; background: #fff; font-size: 14px; color: var(--muted); box-shadow: 0 0 0 1px rgba(0,0,0,.06); }
.name-field input { flex: 1; min-width: 0; border: 0; background: transparent; font: inherit; font-size: 16px; font-weight: 500; color: var(--ink); outline: none; }

.qbar { display: flex; align-items: center; gap: 12px; }
.round { width: 44px; height: 44px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 1px rgba(0,0,0,.06); flex-shrink: 0; }
.segs { display: flex; gap: 4px; }
.seg { flex: 1; height: 4px; border-radius: 2px; background: var(--line); }
.seg--done { background: var(--ink); }
.seg--now { background: var(--accent); }
.qtext { margin: 40px 8px 24px; font-size: 27px; line-height: 1.2; letter-spacing: -.035em; }
.options { display: flex; flex-direction: column; gap: 10px; }
.option { display: flex; align-items: center; gap: 14px; height: 64px; padding: 0 12px; border: 0; border-radius: 18px; background: #fff; text-align: left; font-size: 16px; font-weight: 500; box-shadow: 0 0 0 1px rgba(0,0,0,.06), 0 2px 6px rgba(0,0,0,.03); }
.option .mono { width: 40px; height: 40px; border-radius: 12px; background: var(--fill); color: var(--soft); display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
.option[aria-checked="true"] { font-weight: 600; box-shadow: 0 0 0 2px var(--ink), 0 8px 24px rgba(0,0,0,.08); }
.option[aria-checked="true"] .mono { background: var(--ink); color: #fff; }

.score-card { padding: 26px 22px 22px; background: var(--ink); color: #fff; }
.score-card .mono { color: var(--faint); }
/* A paragraph keeps the height of the line it used to sit on as a span inside the card's 15px text. */
.score-card__quiz { margin: 0; line-height: 22.5px; }
.score-row { display: flex; align-items: flex-end; justify-content: space-between; margin-top: 8px; }
.big { margin: 0; font-size: 80px; font-weight: 700; line-height: .9; letter-spacing: -.06em; }
.big span { color: var(--soft); }
.rank { margin: 0; padding: 7px 14px; border-radius: 999px; background: var(--accent); color: var(--ink); font-size: 14px; font-weight: 600; }
.nudge { margin: 14px 0 0; color: ${QUIZME_COLORS.nudge}; }
.pair { display: flex; gap: 8px; margin-top: 18px; }
.pair__light, .pair__dark { flex: 1; height: 50px; border: 0; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-weight: 500; }
.pair__light { background: #fff; color: var(--ink); }
.pair__dark { background: #262626; color: #fff; }
.answer { display: flex; gap: 12px; align-items: flex-start; padding: 12px 10px; font-size: 14px; line-height: 1.45; }
.answer__mark { width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 13px; font-weight: 700; }
.answer__mark--right { background: var(--good-bg); color: var(--good); }
.answer__mark--wrong { background: var(--bad-bg); color: var(--bad); }
.answer b { display: block; font-weight: 500; }
.answer s { color: var(--muted); }
.answer em { font-style: normal; color: var(--good); font-weight: 500; }
.more { margin: 4px 10px 10px; font-size: 14px; color: var(--soft); }
.make-own { display: flex; align-items: center; justify-content: space-between; padding: 18px 20px; border-radius: 20px; }
.make-own b { display: block; font-size: 15px; }
.make-own small { font-size: 13px; color: var(--muted); }

/* Wide screens: the review list runs in two columns, and the player screens use the room beside them. */
@media (min-width: 1100px) {
  .qlist { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
  .q--editing { grid-column: 1 / -1; }
}
@media (min-width: 900px) {
  .phone { max-width: 720px; padding-top: 24px; }
  .phone--split { max-width: 1040px; flex-direction: row; align-items: flex-start; gap: 20px; }
  .phone--split .col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 12px; }
  .phone--split .col:first-child { flex: 1.15; }
  .phone--split .name-field { margin-top: 0; }
  .quiz-name { font-size: 48px; }
  .qtext { margin: 56px 8px 32px; font-size: 36px; }
  .options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .option { height: 76px; font-size: 17px; }
  #view-question .btn--block { max-width: 320px; margin: 20px auto 0; }
  .big { font-size: 96px; }
}

@media (max-width: 760px) {
  .q__opts, .edit { padding-left: 0; }
  .top__link { display: none; }
  .how__inner { padding: 14px; gap: 14px; }
  .feature { padding: 22px; }
  .dock { bottom: 12px; }
  .dock__bar { width: 100%; gap: 8px; padding: 6px 6px 6px 16px; }
  .dock__bar .btn { height: 44px; padding: 0 16px; }
  .dock__bar #readyCount { flex: 1; font-size: 14px; }
}
@media (max-width: 480px) {
  .top { height: 60px; }
  .btn--sm { height: 36px; padding: 0 14px; font-size: 14px; }
  #stepChip { display: none; }
  .btn { padding: 0 20px; }
  .form__bar .btn { width: 100%; }
  .q { padding: 16px; }
  .q__head { gap: 10px; }
  .q__opts, .edit__opts { grid-template-columns: 1fr; }
  .done { padding: 28px 20px; }
  .done .page-title { font-size: 30px; }
  .quiz-name { font-size: 30px; }
  .qtext { margin: 28px 4px 20px; font-size: 23px; }
  .option { height: 58px; font-size: 15px; }
  .big { font-size: 64px; }
  .pad { padding: 18px; }
}
`;

const JS = `const QUESTIONS = ${JSON.stringify(QUESTIONS)};
const NOTES = ${JSON.stringify(NOTES)};
const PLAYERS = ${JSON.stringify(PLAYERS)};
const AMAN = ${JSON.stringify(AMAN)};
const MIN_NOTES = 120;

const copy = (value) => JSON.parse(JSON.stringify(value));
const seed = () => ({
  form: { title: ${JSON.stringify(QUIZME_SAMPLE.title)}, maker: ${JSON.stringify(QUIZME_SAMPLE.maker)}, notes: NOTES, count: 10 },
  quiz: { title: ${JSON.stringify(QUIZME_SAMPLE.title)}, maker: ${JSON.stringify(QUIZME_SAMPLE.maker)}, questions: copy(QUESTIONS), published: true, link: "${QUIZME_DOMAIN}/quiz/abc123" },
  players: copy(PLAYERS),
  player: { name: ${JSON.stringify(QUIZME_SAMPLE.player)}, answers: [] },
});

let { form, quiz, players, player } = seed();
let step = 0;
let finished = false;
let editing = null;
let generating = false;
let showAll = false;

const ICON_EDIT = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"></path></svg>';
const ICON_DELETE = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"></path></svg>';
const $ = (id) => document.getElementById(id);
const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const initial = (name) => esc(name.trim()[0] || "?").toUpperCase();
const ordinal = (n) => n + (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th");
const score = () => player.answers.filter((a, i) => quiz.questions[i] && a === quiz.questions[i].answer).length;

// Everyone who played, with you at the end if you finished. A player who ties goes below the ones who played first.
const board = () => {
  const all = players.map((p) => ({ ...p, you: false }));
  if (finished) all.push({ name: player.name, score: score(), you: true });
  return all.sort((a, b) => b.score - a.score);
};
const boardRows = (rows) => rows.map((p) =>
  '<div class="who' + (p.you ? " who--you" : "") + '"><span class="mono rank-n">' + p.rank + '</span><span class="av' + (p.you ? " av--dark" : "") + '">' + initial(p.name) + '</span><span class="grow">' + esc(p.name) + (p.you ? ' <span class="muted">· you</span>' : "") + '</span><span class="mono">' + p.score + "/" + quiz.questions.length + "</span></div>").join("");
const ranked = () => board().map((p, i) => ({ ...p, rank: i + 1 }));

const drawCreate = () => {
  $("quizTitle").value = form.title;
  $("makerName").value = form.maker;
  $("notes").value = form.notes;
  drawCount();
  $("generateBtn").disabled = generating;
  $("generateBtn").textContent = generating
    ? ${JSON.stringify(MAKE_QUIZ_FORM_PIECES.writing)}
    : ${JSON.stringify(MAKE_QUIZ_FORM_PIECES.generate)};
};
const drawCount = () => {
  document.querySelectorAll("[data-count]").forEach((b) => {
    const n = Number(b.dataset.count);
    b.classList.toggle("on", n === form.count);
    b.textContent = n === form.count ? n + " questions" : n;
  });
  $("charCount").textContent = form.notes.length.toLocaleString("en-IN") + " / 5,000";
};
// The notes box grows with the notes, so a pasted unit shows whole instead of scrolling inside a fixed box.
const fitNotes = () => {
  const box = $("notes");
  box.style.height = "auto";
  box.style.height = box.scrollHeight + "px";
};

const drawReview = () => {
  const n = quiz.questions.length;
  $("reviewTitle").textContent = quiz.title;
  $("reviewCount").textContent = n + " questions";
  $("reviewBy").textContent = "by " + quiz.maker;
  $("readyCount").innerHTML = "<b>" + n + "</b> questions ready";
  $("regenerateBtn").disabled = generating;
  $("regenerateBtn").textContent = generating ? "Writing…" : "Regenerate";
  $("questionList").innerHTML = quiz.questions.map((q, i) => {
    const num = '<span class="q__num mono">' + String(i + 1).padStart(2, "0") + "</span>";
    if (editing === i) {
      return '<article class="card q q--editing" data-q="' + i + '"><div class="q__head">' + num + '<span class="muted">Editing</span></div>' +
        '<div class="edit"><label><span class="sr">Question</span><input type="text" id="editQuestion" value="' + esc(q.q) + '" /></label>' +
        '<p class="edit__hint">Tap the circle to mark the right answer</p><div class="edit__opts">' +
        q.options.map((o, j) => '<label><input type="radio" name="correct" value="' + j + '"' + (j === q.answer ? " checked" : "") + ' aria-label="Option ' + (j + 1) + ' is right" /><input type="text" data-o="' + j + '" value="' + esc(o) + '" /></label>').join("") +
        '</div><div class="row-gap"><button class="btn btn--dark btn--sm" id="saveEdit" type="button">Save</button><button class="btn btn--light btn--sm" id="cancelEdit" type="button">Cancel</button></div></div></article>';
    }
    return '<article class="card q" data-q="' + i + '"><div class="q__head">' + num + '<h2 class="q__text">' + esc(q.q) + "</h2>" +
      '<button class="icon" data-edit="' + i + '" type="button" aria-label="Edit question ' + (i + 1) + '">' + ICON_EDIT + "</button>" +
      '<button class="icon" data-delete="' + i + '" type="button" aria-label="Delete question ' + (i + 1) + '"' + (n === 1 ? " disabled" : "") + ">" + ICON_DELETE + "</button></div>" +
      '<div class="q__opts">' + q.options.map((o, j) => '<div class="opt' + (j === q.answer ? " opt--ok" : "") + '">' + (j === q.answer ? "✓ " : "") + esc(o) + "</div>").join("") + "</div></article>";
  }).join("");
};

const drawPublished = () => {
  $("publishedMeta").textContent = quiz.title + " · " + quiz.questions.length + " questions. Anyone with the link can play.";
  $("quizLink").value = quiz.link;
  $("copyBtn").textContent = "Copy";
};

const drawChat = () => {
  $("chatFrom").textContent = quiz.maker;
  $("chatTitle").textContent = quiz.title;
  $("chatUrl").textContent = quiz.link;
  $("chatAbout").textContent = quiz.maker + " challenged you · " + quiz.questions.length + " questions";
};

const drawPlay = () => {
  const rows = ranked().filter((p) => !p.you).slice(0, 3);
  $("challengerAv").textContent = initial(quiz.maker);
  $("challenger").innerHTML = "<b>" + esc(quiz.maker) + "</b> challenged you";
  $("playTitle").textContent = quiz.title;
  $("playCount").textContent = quiz.questions.length + " questions";
  $("playedCount").textContent = board().length + " played";
  $("topScores").innerHTML = '<h2 class="board__head">Top scores</h2>' + (rows.length ? boardRows(rows) : '<p class="empty">No one has played yet. Be the first.</p>');
  $("playerName").value = player.name;
};

const drawQuestion = () => {
  const q = quiz.questions[step];
  const picked = player.answers[step];
  $("progress").innerHTML = quiz.questions.map((x, i) => '<i class="seg' + (i < step ? " seg--done" : i === step ? " seg--now" : "") + '"></i>').join("");
  $("qCount").textContent = step + 1 + "/" + quiz.questions.length;
  $("questionText").textContent = q.q;
  $("options").innerHTML = q.options.map((o, i) =>
    '<button class="option" role="radio" aria-checked="' + (picked === i) + '" data-option="' + i + '" type="button"><span class="mono">' + "ABCD"[i] + "</span>" + esc(o) + "</button>").join("");
  $("nextBtn").disabled = picked === undefined;
  $("nextBtn").textContent = step === quiz.questions.length - 1 ? "See my score →" : "Next →";
};

const drawResult = () => {
  const rows = ranked();
  const me = rows.find((p) => p.you);
  const above = rows.filter((p) => p.score > me.score).pop();
  const total = quiz.questions.length;
  $("resultQuiz").textContent = quiz.title + " · " + quiz.maker;
  $("score").innerHTML = me.score + "<span>/" + total + "</span>";
  $("rank").textContent = ordinal(me.rank) + " of " + rows.length;
  $("nudge").textContent = above ? "Just " + (above.score - me.score) + " behind " + above.name + ". Play again?" : "You're on top. Send it to the class and see who beats you.";
  $("leaderboard").innerHTML = '<h2 class="board__head">Leaderboard</h2>' + boardRows(rows.filter((p) => p.rank <= 5 || p.you));
  const shown = showAll ? quiz.questions : quiz.questions.slice(0, 3);
  $("answers").innerHTML = shown.map((q, i) => {
    const right = player.answers[i] === q.answer;
    return '<div class="answer"><span class="answer__mark answer__mark--' + (right ? "right" : "wrong") + '" role="img" aria-label="' + (right ? "Right" : "Wrong") + '">' + (right ? "✓" : "✕") + "</span><div><b>" + esc(q.q) + "</b>" +
      (right ? '<span class="muted">' + esc(q.options[q.answer]) + "</span>" : "<s>" + esc(q.options[player.answers[i]]) + "</s> · <em>" + esc(q.options[q.answer]) + "</em>") + "</div></div>";
  }).join("");
  $("showAll").textContent = showAll ? "Show fewer" : "Show all " + total;
  $("shareScore").textContent = "Share score";
};

const draw = { home: () => {}, create: drawCreate, review: drawReview, published: drawPublished, chat: drawChat, play: drawPlay, question: drawQuestion, result: drawResult };
const STEP_CHIP = { create: "Step 1 of 2", review: "Step 2 of 2" };
const PLAYER_VIEWS = ["play", "question", "result"];

const route = () => {
  let view = draw[location.hash.slice(1)] ? location.hash.slice(1) : "home";
  // A player screen opened directly, before there is anything to show on it, falls back to the quiz's start.
  if ((view === "question" && !quiz.questions[step]) || (view === "result" && !finished)) view = "play";
  draw[view]();
  document.querySelectorAll(".view").forEach((el) => el.classList.toggle("on", el.id === "view-" + view));
  if (view === "create") fitNotes();
  $("stepChip").hidden = !STEP_CHIP[view];
  $("stepChip").textContent = STEP_CHIP[view] || "";
  $("topLinks").hidden = PLAYER_VIEWS.includes(view);
  // The group chat is another app on the friend's phone, so QuizMe's own bar isn't over it.
  document.querySelector(".top").style.display = view === "chat" ? "none" : "";
  document.querySelectorAll("[data-nav]").forEach((a) => (a.dataset.nav === view ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
};
const go = (view) => { if (location.hash === "#" + view) route(); else location.hash = view; };

// The sample has no AI: it always writes the same questions, after a short wait like the real one.
// Kept so a reset can cancel it: questions written after the screen was reset would close an edit the coach
// had just opened, or pull the screen back to review.
let writing;
const write = (count, then) => {
  generating = true;
  route();
  writing = setTimeout(() => {
    generating = false;
    quiz.questions = copy(QUESTIONS.slice(0, count));
    editing = null;
    then();
  }, 1200);
};

// In a srcdoc frame a bare "#view" link resolves against the host page and would load it inside the frame, so links are handled here.
document.addEventListener("click", (e) => {
  const link = e.target.closest("a[href^='#']");
  if (link) { e.preventDefault(); go(link.getAttribute("href").slice(1)); }
  const count = e.target.closest("[data-count]");
  if (count) { form.count = Number(count.dataset.count); drawCount(); }
  const edit = e.target.closest("[data-edit]");
  if (edit) { editing = Number(edit.dataset.edit); drawReview(); }
  const del = e.target.closest("[data-delete]");
  if (del && quiz.questions.length > 1) { quiz.questions.splice(Number(del.dataset.delete), 1); editing = null; drawReview(); }
  const option = e.target.closest("[data-option]");
  if (option) { player.answers[step] = Number(option.dataset.option); drawQuestion(); }
});

$("createForm").addEventListener("submit", (e) => e.preventDefault());
$("createForm").addEventListener("input", (e) => {
  if (e.target.id === "quizTitle") form.title = e.target.value;
  if (e.target.id === "makerName") form.maker = e.target.value;
  if (e.target.id === "notes") { form.notes = e.target.value; drawCount(); fitNotes(); }
});
$("generateBtn").addEventListener("click", () => {
  const err = !form.title.trim() ? "Give your quiz a title."
    : !form.maker.trim() ? "Add your name, so friends know who challenged them."
    : form.notes.trim().length < MIN_NOTES ? "Paste a bit more. Questions need at least " + MIN_NOTES + " characters of notes."
    : "";
  $("createError").hidden = !err;
  $("createError").textContent = err;
  if (err || generating) return;
  quiz = { title: form.title.trim(), maker: form.maker.trim(), questions: [], published: false, link: "${QUIZME_DOMAIN}/quiz/k7m2qx" };
  players = [];
  finished = false;
  write(form.count, () => go("review"));
});

$("questionList").addEventListener("click", (e) => {
  if (e.target.id === "cancelEdit") { editing = null; drawReview(); }
  if (e.target.id === "saveEdit") {
    const q = quiz.questions[editing];
    q.q = $("editQuestion").value.trim() || q.q;
    document.querySelectorAll("[data-o]").forEach((input) => { q.options[Number(input.dataset.o)] = input.value.trim() || q.options[Number(input.dataset.o)]; });
    q.answer = Number(document.querySelector("[name='correct']:checked").value);
    editing = null;
    drawReview();
  }
});
$("regenerateBtn").addEventListener("click", () => { if (!generating) write(form.count, drawReview); });
$("publishBtn").addEventListener("click", () => { quiz.published = true; go("published"); });
$("copyBtn").addEventListener("click", () => {
  try { navigator.clipboard.writeText("https://" + quiz.link).catch(() => {}); } catch (e) {}
  $("copyBtn").textContent = "Copied";
});

$("startBtn").addEventListener("click", () => {
  const name = $("playerName").value.trim();
  $("playError").hidden = !!name;
  $("playError").textContent = name ? "" : "Type your name, so it shows on the leaderboard.";
  if (!name) return;
  player = { name, answers: [] };
  step = 0;
  finished = false;
  showAll = false;
  go("question");
});
$("nextBtn").addEventListener("click", () => {
  if (player.answers[step] === undefined) return;
  if (step < quiz.questions.length - 1) { step++; drawQuestion(); return; }
  finished = true;
  go("result");
});
$("showAll").addEventListener("click", () => { showAll = !showAll; drawResult(); });
$("shareScore").addEventListener("click", () => { $("shareScore").textContent = "Score copied"; });

window.addEventListener("hashchange", route);
window.addEventListener("resize", () => { if (location.hash === "#create") fitNotes(); });
route();

// ── The instructor ──
// The course intro drives this app from outside: it resets the sample data, shows a screen, and runs a list of
// actions with a visible cursor. A real click by the viewer is reported so the intro can step aside.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// The coach's own styles live here, not in styles.css, so they stay when the coach switches the app's CSS off.
const coachStyle = document.createElement("style");
coachStyle.textContent = [
  '#__cursor { position: fixed; left: 0; top: 0; z-index: 2147483647; pointer-events: none; opacity: 0; margin: -13px 0 0 -13px; transition: transform .55s cubic-bezier(.4, 0, .2, 1), opacity .2s; filter: drop-shadow(0 2px 3px rgba(32,32,32,.35)); }',
  '#__cursor::before { content: ""; position: absolute; left: -1px; top: -1px; width: 28px; height: 28px; border-radius: 50%; background: rgba(214,173,69,.35); animation: __halo 1.6s ease-in-out infinite; }',
  '@keyframes __halo { 50% { transform: scale(1.6); opacity: .15; } }',
  '.__ripple { position: fixed; z-index: 2147483646; width: 28px; height: 28px; margin: -14px 0 0 -14px; border: 2px solid #d6ad45; border-radius: 50%; pointer-events: none; animation: __rip .5s ease-out forwards; }',
  '@keyframes __rip { from { transform: scale(.3); opacity: 1; } to { transform: scale(1.5); opacity: 0; } }',
  '.__active { outline: 2px solid #d6ad45 !important; outline-offset: 1px; }',
].join("\\n");
document.head.appendChild(coachStyle);
const appCss = () => document.querySelector('style[data-file="styles.css"]');
const setCss = (on) => { const el = appCss(); if (el && el.sheet) el.sheet.disabled = !on; };
const cursor = document.createElement("div");
cursor.id = "__cursor";
// The coach's marker: a gold ring with a dot in it, not an arrow, so it never reads as the viewer's own mouse.
cursor.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" style="display:block"><circle cx="12" cy="12" r="8.5" fill="#d6ad45" stroke="#202020" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#202020"/></svg>';
document.body.appendChild(cursor);
let runId = 0;
let at = { x: 40, y: 40 };
// On the viewer's turn: the element the coach is waiting for them to press.
let awaitSel = null;

const moveTo = async (selector, speed) => {
  const el = document.querySelector(selector);
  if (!el) return null;
  el.scrollIntoView({ block: "nearest" });
  const r = el.getBoundingClientRect();
  at = { x: r.left + Math.min(r.width / 2, 70), y: r.top + r.height / 2 };
  cursor.style.transitionDuration = 550 / speed + "ms";
  cursor.style.opacity = "1";
  cursor.style.transform = "translate(" + at.x + "px," + at.y + "px)";
  await sleep(620 / speed);
  return el;
};
const ripple = () => {
  const dot = document.createElement("i");
  dot.className = "__ripple";
  dot.style.left = at.x + "px";
  dot.style.top = at.y + "px";
  document.body.appendChild(dot);
  setTimeout(() => dot.remove(), 600);
};
const setValue = (el, value) => {
  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
};
// An element that isn't on the page is skipped, so the cursor never stalls on it.
const perform = async (a, speed, id) => {
  if (a.do === "wait") return sleep(a.ms / speed);
  if (a.do === "set") { const box = document.querySelector(a.into); if (box) setValue(box, a.text); return; }
  // The rest of the quiz played with the sample answers, and the result opened: getting to the end without
  // answering every question on screen.
  if (a.do === "finish") { player.answers = AMAN.slice(); finished = true; go("result"); return; }
  const el = await moveTo(a.on || a.into, speed);
  // A run stopped while the cursor was on its way (the step moved on, or it paused) must not act on the
  // screen the next step set up: a late click there once took the app back to Make a quiz.
  if (!el || a.do === "hover" || id !== runId) return;
  if (a.do === "click") { ripple(); await sleep(160 / speed); if (id !== runId) return; el.click(); await sleep(260 / speed); }
  // Pasted, not typed: the cursor goes to the box, and the whole text lands at once.
  if (a.do === "paste") { ripple(); await sleep(200 / speed); if (id !== runId) return; setValue(el, a.text); await sleep(300 / speed); }
  if (a.do === "type") {
    el.classList.add("__active");
    setValue(el, "");
    for (const ch of a.text) {
      if (id !== runId) break;
      setValue(el, el.value + ch);
      await sleep(65 / speed);
    }
    await sleep(250 / speed);
    el.classList.remove("__active");
  }
};

// Each screen opens on the sample as it would look there: the player screens with Aman part-way, or finished.
const reset = (view) => {
  runId++;
  setCss(true);
  cursor.style.opacity = "0";
  ({ form, quiz, players, player } = seed());
  step = 0;
  finished = false;
  editing = null;
  generating = false;
  clearTimeout(writing);
  showAll = false;
  if (view === "question") { player.answers = AMAN.slice(0, 3); step = 3; }
  if (view === "result") { player.answers = AMAN.slice(); finished = true; }
  $("createError").hidden = true;
  $("playError").hidden = true;
  document.querySelectorAll(".__active").forEach((el) => el.classList.remove("__active"));
  window.scrollTo(0, 0);
  go(view);
};

window.addEventListener("message", async (e) => {
  const d = e.data;
  if (!d || !d.__intro) return;
  if (d.__intro === "reset") reset(d.view || "home");
  if (d.__intro === "view") go(d.view);
  // Pausing stops the run and takes the marker away with it, so a paused app shows no pointer.
  if (d.__intro === "stop") { runId++; cursor.style.opacity = "0"; }
  if (d.__intro === "hide") cursor.style.opacity = "0";
  if (d.__intro === "css") setCss(!!d.on);
  if (d.__intro === "await") awaitSel = d.selector || null;
  if (d.__intro === "run") {
    const id = ++runId;
    for (const a of d.actions) {
      if (id !== runId) return;
      await perform(a, d.speed || 1, id);
    }
    if (id === runId) parent.postMessage({ __intro: "done", key: d.key }, "*");
  }
  if (d.__intro === "snapshot") parent.postMessage({ __intro: "snapshot", id: d.id, state: snapshot(), reads: (d.selectors || []).map(read) }, "*");
});

// What the coach is told about the screen when it answers: the state behind it, not the pixels.
const shownText = (id) => ($(id).hidden ? null : $(id).textContent);
const snapshot = () => ({
  view: draw[location.hash.slice(1)] ? location.hash.slice(1) : "home",
  form: { title: form.title, maker: form.maker, notesLength: form.notes.length, count: form.count },
  quiz: {
    title: quiz.title,
    maker: quiz.maker,
    published: quiz.published,
    link: quiz.link,
    questions: quiz.questions.map((q) => q.q + " [" + q.options.map((o, i) => (i === q.answer ? "right: " : "") + o).join(" | ") + "]"),
  },
  generating,
  editing: editing === null ? null : editing + 1,
  player: { name: player.name, answered: player.answers.filter((a) => a !== undefined).length, onQuestion: step + 1, finished, score: score() },
  leaderboard: ranked().map((p) => p.rank + ". " + p.name + " " + p.score + "/" + quiz.questions.length + (p.you ? " (the player)" : "")),
  createError: shownText("createError"),
  playError: shownText("playError"),
});
const read = (selector) => {
  let el = null;
  try { el = document.querySelector(selector); } catch (e) {}
  if (!el) return { selector, visible: false, text: "" };
  const visible = el.getClientRects().length > 0 && !el.closest("[hidden]");
  return { selector, visible, text: (el.value !== undefined && el.tagName !== "BUTTON" ? el.value : el.textContent).trim().replace(/\\s+/g, " ") };
};
// The coach's names for things, so a press can be reported as the thing the learner pressed.
const TARGETS = Object.entries(${JSON.stringify(Object.fromEntries(Object.entries(QUIZME_TARGETS).map(([id, t]) => [id, t.selector])))});
const named = (el) => {
  for (let n = el; n && n.matches; n = n.parentElement) {
    const hit = TARGETS.find(([, selector]) => n.matches(selector));
    if (hit) return hit[0];
  }
  return null;
};
const labelOf = (el) => {
  const n = el.closest("button, a, input, select, textarea, article, .card") || el;
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName)) return (n.getAttribute("placeholder") || n.name || n.id || n.tagName.toLowerCase()) + " field";
  return (n.innerText || n.textContent).trim().replace(/\\s+/g, " ").slice(0, 80);
};
// A real press (a scripted click never fires pointerdown) means the viewer took the mouse, or did what the coach asked.
document.addEventListener("pointerdown", (e) => {
  const el = e.target;
  if (!el || !el.closest) return;
  const asked = awaitSel && el.closest(awaitSel);
  parent.postMessage({ __intro: asked ? "tapped" : "touch", target: named(el), text: labelOf(el), view: location.hash.slice(1) }, "*");
}, true);
`;

export const QUIZME_APP_FILES = [
  { name: 'index.html', language: 'html' as const, content: HTML },
  { name: 'styles.css', language: 'css' as const, content: CSS },
  { name: 'script.js', language: 'javascript' as const, content: JS },
];

/** A piece of the app on its own, styled as the app styles it, in a column `width` wide. */
export function quizmeAppPiece(html: string, width: number) {
  return [
    {
      name: 'index.html',
      language: 'html' as const,
      content: `<!DOCTYPE html>
<html>
  <head>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main style="max-width: ${width}px; margin: 64px auto; padding: 0 16px;">
      ${html}
    </main>
  </body>
</html>
`,
    },
    { name: 'styles.css', language: 'css' as const, content: CSS },
  ];
}
