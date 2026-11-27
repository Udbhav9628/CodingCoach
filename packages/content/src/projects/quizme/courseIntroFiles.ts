import type { IntroFile } from '../../types';

// The scratch code the course intro opens on the lesson screen: two small QuizMe screens, short enough to read.
// They are real code the preview runs, and they are gone once lesson 1 starts. Every line a step points at or
// types into must match these exactly.

const CSS = `body { margin: 0; font-family: system-ui, sans-serif; background: #f4f4f2; color: #0a0a0a; }
.screen { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; max-width: 720px; margin: 0 auto; padding: 24px; }
.card { background: #fff; border-radius: 24px; padding: 20px; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.04), 0 16px 40px rgba(0, 0, 0, 0.06); }
.dark { background: #0a0a0a; color: #fff; }
h1 { margin: 8px 0; font-size: 28px; }
h2 { margin: 0 0 8px; font-size: 13px; font-weight: 400; color: #737373; }
.muted { color: #737373; font-size: 14px; margin: 0; }
.btn { width: 100%; margin-top: 16px; padding: 14px; border: 0; border-radius: 999px; background: #0a0a0a; color: #fff; font-size: 15px; }
ol { margin: 0; padding: 0; list-style: none; }
li { display: flex; justify-content: space-between; padding: 9px 10px; font-size: 14px; }
.big { font-size: 56px; font-weight: 700; margin: 8px 0 0; }
.answer { padding: 10px 0; font-size: 14px; border-bottom: 1px solid #e5e5e5; }
.answer:last-child { border-bottom: 0; }
.right { color: #15803d; }
.wrong { color: #b91c1c; }
`;

/** The player's first screen, with the top scores box: the learner makes it show five. */
export const INTRO_PLAY_FILES: IntroFile[] = [
  {
    name: 'play.html',
    language: 'html',
    content: `<main class="screen">
  <section class="card">
    <p class="muted">Riya challenged you</p>
    <h1>DBMS Unit 3</h1>
    <p class="muted">10 questions · 23 played</p>
    <button class="btn">Start quiz →</button>
  </section>
  <section class="card" id="topScores">
    <h2>Top scores</h2>
    <ol id="scoreList"></ol>
  </section>
</main>
`,
  },
  { name: 'play.css', language: 'css', content: CSS },
  {
    name: 'play.js',
    language: 'javascript',
    content: `// Everyone who played Riya's quiz, best first.
const players = [
  { name: "Priya", score: 9 },
  { name: "Rahul", score: 8 },
  { name: "Sana", score: 8 },
  { name: "Karan", score: 6 },
  { name: "Neha", score: 6 },
  { name: "Arjun", score: 6 },
];

// Only the top few go in the box.
const top = players.slice(0, 3);

const list = document.getElementById("scoreList");
top.forEach((player) => {
  list.innerHTML += "<li><span>" + player.name + "</span><b>" + player.score + "/10</b></li>";
});
`,
  },
];

/** Riya's result, with a bug that throws no error: her picks are text, so none of them equal the answers. */
export const INTRO_RESULT_FILES: IntroFile[] = [
  {
    name: 'play.html',
    language: 'html',
    content: `<main class="screen">
  <section class="card dark">
    <p class="muted">DBMS Unit 3 · Riya</p>
    <p class="big" id="score"></p>
  </section>
  <section class="card" id="answers"></section>
</main>
`,
  },
  { name: 'play.css', language: 'css', content: CSS },
  {
    name: 'play.js',
    language: 'javascript',
    content: `const quiz = [
  { q: "Which normal form removes transitive dependency?", options: ["1NF", "2NF", "3NF", "BCNF"], answer: 2 },
  { q: "What does the A in ACID stand for?", options: ["Atomicity", "Availability", "Accuracy", "Access"], answer: 0 },
  { q: "Which key is unique for every row?", options: ["Foreign key", "Primary key", "Index", "View"], answer: 1 },
];

// What Riya tapped on each question.
const picks = ["2", "0", "1"];

let score = 0;
let answers = "";
quiz.forEach((item, i) => {
  const right = picks[i] === item.answer;
  if (right) {
    score = score + 1;
  }
  answers += '<p class="answer ' + (right ? "right" : "wrong") + '">' + (right ? "✓ " : "✕ ") + item.q +
    "<br>Riya picked " + item.options[picks[i]] + ". Right answer: " + item.options[item.answer] + "</p>";
});

document.getElementById("score").textContent = score + "/" + quiz.length;
document.getElementById("answers").innerHTML = answers;
`,
  },
];
