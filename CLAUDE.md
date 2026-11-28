# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> **Product flow: a project-first roadmap, HTML → CSS → JS, with content built only up to the 1st capstone.** Where the sections further down describe a multi-topic course or a different roadmap, this note wins.
>
> - The course is a **roadmap of projects**, and more projects will be added over time. Two are playable today: **HTML Lesson 1, Tags and elements** (`/learn?topicId=html-1-tags`) and the older **result-card capstone** (`/learn?topicId=capstone-1-result-card`). Each one is the opening demo, the tour, the build, coach chat, and grading.
> - The roadmap flows **HTML, then CSS, then JS**. The **complete roadmap is shown** to the learner: every stage and project slot, including the ones with no content yet. It is not built in code yet; the plan below is its source.
> - **The roadmap up to Capstone 1: nine lessons, then the capstone.** **Capstone 1 is QuizMe's Make a quiz form**: heading and subline, Title and Your name fields, the notes box, a 5/10 toggle, a live character count, and Generate. Generate checks the title, then the name, then at least 120 characters of notes, shows the first problem as an error line, and on success only shows "Writing questions…". Writing and showing the questions (arrays, `map`, `fetch`/`async`) belongs to Capstone 2. Each lesson builds one piece of the form:
>   1. **HTML 1, Tags and the page frame**: the heading and subline (`h1`, `p`, tag pairs, the frame). Authored: the learner writes the heading, the line under it, and the tip under the form.
>   2. **HTML 2, Form pieces and names**: the fields, notes box and button (`input`, `textarea`, `button`, grouping with `div`, `class` and `id` as the handles CSS and JS grab).
>   3. **CSS 1, Rules and the box**: a selector picks elements, properties change them; padding, margin, background, radius.
>   4. **CSS 2, Layout with flex**: fields side by side, the bottom row spread apart, the column centred.
>   5. **JS 1, Values and text**: variables, `.length`, `.trim()`, joining text with `+`.
>   6. **JS 2, Decisions** (Level 3): `if`, `!`, an empty string counts as false; the three checks in order.
>   7. **JS 3, Functions**: a function that returns the error message.
>   8. **JS 4, The page from JS**: read `.value`, write `.textContent`, toggle a class (a class is a state the screen can be in).
>   9. **JS 5, Events and state** (Level 3): typing updates the count, 5/10 changes `count` and redraws. This is where the learner first keeps the screen in step with the data by hand, the problem React later solves.
>   The goal is a full-stack developer who works alongside AI, not syntax coverage. Teach the mental models, reading code and debugging; put each lesson's "read it before you write it" and one "it broke, find why" moment first. Fine styling (`letter-spacing`, `box-shadow`, exact colours), `:hover`/`:focus`, resetting default form styles, `placeholder`/`maxlength`, template literals, `querySelectorAll`/`forEach`, `data-*` and number formatting are not taught before Capstone 1: when the form needs them they come in the starter code. The result-card capstone (`capstone-1-result-card`, `quizme/resultCard.ts`) predates this plan and is **retired**. Keep its code until the Make a quiz capstone is implemented, then delete it in that change. Do not build on it or extend it.
> - **Content is built only up to the 1st capstone.** Projects and lessons after it appear on the roadmap as upcoming and are not authored or walkable until they are designed. Do not author content past the 1st capstone without being asked.
> - Earlier topics survive as **theory lessons** the coach can open. When a lesson ends, the learner is back on the project they came from. Those topics have no exercises of their own.
> - HTML Lesson 1 runs in three parts. First the coach teaches with no turn for the learner. It plays three animations across the workspace: QuizMe's whole Make a quiz page with its words (heading, the line under it, the tip) lifting out of it, the CSS removed from them (`styles.css` struck out, labels showing what the CSS did), then the HTML file they come from, where a tag pair closes around the heading. Then, in the editor, it makes `index.html`, puts tags around two lines of the home page (`QUIZME_HERO`), runs the heading through `h1` to `h6`, and builds the page frame around them (doctype, `html`, `head` with a title, `body`, then indents to show what is inside). Tags always go on in pairs (`wrap`: the page waits for both), so a lone opening tag never turns the rest of the page into a heading. Its lines are in plain English for learners who read English as a second language: short sentences, one name per thing, and every idea also on screen. Next it briefs the task on the real screen's words, alone and styled, saying the learner's will look plain and that the form goes between them later. Last it removes its own lines from `body` (a cue's `change`) and hands over: the frame stays, and the learner writes the three (heading, the line under it, the tip) inside `body`, deciding which is the main heading. Submit asks the coach (`appProject.review`, the `submit-review` AI feature) instead of running a check script. The words live in `quizme/makeQuizScreen.ts` and the app's create screen is built from them, so the lesson's target always matches the real screen. Tour steps can point at part of a line (`part`), show another page in the preview (`preview`, with `quizmeAppPiece` for one piece of the app on its own), put a tag pair around text (`wrap`), change a file at once on a cue word (`change`), hold the typing until a cue word (`typeHere`, so the coach types what it is saying as it says it), make a file through the explorer's new-file box (`create`), play an animation over it (`scene`, drawn with Remotion in `coach/src/tour/scenes/` and played by the course intro's `ScenePlayer`), spread the preview across the workspace (`wide`), keep a `caption` on screen, and end on a `recap`.
> - An unknown `topicId` still lands on the result-card capstone page (`capstone-1-result-card`).
> - **The product is QuizMe, a notes-to-quiz app for students**: paste notes, AI writes the questions (5 or 10, four options each), review and edit them, publish one link, friends play on their phones, and everyone lands on a leaderboard. It was chosen because the learners (college students in India, mostly in 1st or 2nd year) want something they would really use with their class, and because it grows into a real full-stack app (saved quizzes and scores, an AI call on the server). The look follows the QuizMe screen designs: near-black and white, one orange accent, rounded cards, Geist; no emoji art, no pastel tiles. Sample data is a DBMS unit quiz by Riya with 23 classmates on the leaderboard; in the sample, Generate always writes the same canned questions. Lesson 1 opens on a one-time **course intro** (`useCourseIntro`, `?intro=1` or "Show me the finished app" replays it). It is not a separate screen or a video: inside Lesson 1's own workspace the preview spreads across the editor and shows the finished QuizMe app (`quizmeApp.ts`, hash views: the maker's screens, then the player's, which are just responsive, with no device frame), and the coach walks through it a step at a time in the same strip it uses to build the page, with its hand clicking through the app. A press in the app pauses it, one step is the learner's own tap, ⌘K asks a question, and "Start lesson 1" goes straight into the coach building the page. Some theory lessons (`operators`, `primitive-types`, `on-the-page`) still use the earlier shop context (carts) and are not yet moved to QuizMe.
> - There is no onboarding or verify flow. The roadmap is the learner's map of where they are and what comes next.
> - The sections below on **Course Structure**, **Running Application / Story**, **Applied Practice** and the **Learn Page Flow** describe the earlier sequential model. Do not implement product flow from them. Their authoring rules for beats, the real-app exercise, the check script, coach walkthroughs and styling still apply to every project and its theory lessons.
> - The product rests on **three pillars**, described in [Product Pillars](#product-pillars-planned). Most of their extra behavior is **planned, not built**. The scope there (a real backend) overrides the frontend-only endpoint in [Product Scope & Endpoint](#product-scope--endpoint).

---

# Product Pillars (planned)

The platform offers three things a free YouTube tutorial or a chat with ChatGPT does not combine. Status: **only the first exists, in part** (the tour, `useTour`, runs scripted steps today). Pause/resume, exercises that rebuild the same project, and coach memory are **not built yet**. Build them in this order, one at a time, and do not author content past the 1st capstone while doing so.

## 1. Coach-led lessons (the YouTube part, done by the coach)

A YouTube instructor shows how to do it step by step. Here the **coach does the same, inside the real workspace**: it creates the file, types the code, and the real preview updates, one step at a time. It replaces the instructor and the screen recording.

- The learner can **stop it at any moment and change anything**, the way Scrimba works: pause, click into the editor, edit, run. Nothing is locked while paused.
- Pressing **Continue resumes the coach's script**. Decision: **resume overwrites with the script.** The next step restores the scripted code for the file it touches, so the learner's experiment is replaced when the coach types. Say this plainly in the UI before it happens (for example a short "the coach will now type its version" caption), so a learner never loses work by surprise, and keep their paused edits in undo history so ⌘Z/Ctrl+Z still brings them back.
- The existing tour mechanics (`type`, `create`, `at`, `cues`, `await`, `preview`, `recap`) are the foundation. Pause/resume and learner edits mid-script are the new part.
- The same rules as [Coach Walkthroughs](#coach-walkthroughs) apply: the coach narrates, the learner acts at least once, the product stays where it is, the coach stays in the bottom strip.

## 2. Exercises that build the project (not in YouTube, not in ChatGPT)

After the coach-led lesson, the learner **builds it themselves**. The exercise is either the same thing again from a blank file, or a slightly harder variation.

- Example: after the HTML lessons, the learner is asked to build the page's whole structure using everything they have learned, with nothing typed for them.
- Over the course the learner builds **one full project on their own, piece by piece**, one lesson's worth at a time. The project is the thread through the roadmap, not a separate capstone at the end.
- Grading is the existing check script against a fresh hidden copy of the app. A typed-in answer must fail it.
- All the exercise rules above still hold: no leaking the implementation in `task` or `checklist`, starter code must not hand over the concept, and difficulty belongs in the search, not the fix.

## 3. A coach that knows the learner

The coach has the **full context of this learner**, so its help is targeted, not generic, and a stuck beginner gets unstuck inside the situation they are in.

It should know:

- which topics and lessons they have **completed**;
- **where they got stuck before**, and what finally unstuck them (repeated errors, long pauses, "Stuck? Ask me" threads);
- **what they are doing right now**: the lesson or project, the files, the current code, and what changed since the last check;
- what they have already been told, so the coach never repeats an explanation that did not land. It tries a different one.

Decisions:

- **Store it in Supabase, per learner**, with their progress, so it follows them across devices and sessions. It depends on sign-in working, so `REQUIRE_SIGN_IN` and a sign-in page must land first.
- The server builds the coach's context. Memory is read in `packages/ai/src/server` and passed into the prompt there. Prompts and learner memory never live in browser code.
- The coach still teaches, and does not just answer: hints first, then more specific help. Memory is for aiming the help, not for handing over solutions.
- This is personal data. Never send it to an outside service beyond the model call, never put it in analytics event properties, and keep it deletable by the learner.

---

# Project Context

This repository contains an interactive JavaScript + React learning platform designed primarily for **beginners learning frontend development from scratch**.

The platform is not intended to be a traditional documentation/tutorial website.

Its core experience is:

> Learn a concept → interact with it → predict what happens → run/change code → observe the result → practice it → build something with it.

The product is designed around the problems beginners commonly face when learning through YouTube, tutorials, documentation, and AI:

- They can follow tutorials without actually understanding the code.
- They often recognize syntax but cannot reason about what the code does.
- They struggle to connect individual concepts into working applications.
- They forget concepts after passively watching them.
- They don't know what to practice or in what order.
- They can ask an AI for an answer without developing the ability to reason about the answer themselves.

The platform therefore prioritizes **active learning, progressive difficulty, immediate feedback, and contextual application**.

The primary target is:

> **A beginner who wants to become capable of building frontend applications, not merely understand JavaScript syntax.**

Intermediate/self-taught developers may also use the platform, but they are **not the primary design target at this stage**. Do not dilute the beginner experience in an attempt to optimize simultaneously for beginners and intermediates.

The product is not "learn JavaScript." It is:

> Learn enough JavaScript to build real React applications, then learn React.

JavaScript is not the destination — it is the on-ramp to React, and React is not the final destination either. The final goal is: **the learner can build and deploy a frontend application.** See [Product Scope & Endpoint](#product-scope--endpoint) and [Course Structure](#course-structure) below for how this shapes sequencing and cut lines.

---

# Product Philosophy

## 1. Learning by doing

The platform should minimize passive reading.

The ideal learning rhythm is:

```text
Understand
   ↓
Interact
   ↓
Predict
   ↓
Run
   ↓
Observe
   ↓
Change
   ↓
Practice
   ↓
Build
```

Not:

```text
Read
↓
Continue
↓
Continue
↓
Continue
↓
Exercise
```

Every interaction should have a pedagogical reason. Avoid adding interactions simply because "interactive" sounds better.

A Continue button is acceptable when it represents a meaningful transition — it should not exist merely because the next screen needs to be shown. Almost every screen should earn the next transition through an interaction, observation, prediction, or meaningful piece of understanding.

## 2. Prediction is a core learning mechanism

Whenever practical, ask the learner to predict what code will do before revealing the result.

For example:

```text
5 + 3
```

Instead of immediately showing:

```text
8
```

ask:

```text
What do you think happens?

A. 8
B. "53"
C. Error
```

Then reveal the result.

Prediction creates a small mental commitment before the learner receives the answer.

Use this particularly for:

- operators
- comparisons
- truthy/falsy behavior
- logical operators
- variable mutation
- function return values
- loops
- array methods
- object access
- JavaScript behavior that beginners commonly misunderstand

Do not turn every screen into a quiz. Prediction should be used where it meaningfully improves understanding.

## 3. Theory philosophy

Theory is not a mini textbook.

Theory should answer:

> "What mental model does the learner need before they can successfully use this?"

Theory should be:

- short
- visual
- interactive
- concrete
- progressively revealed
- connected to code
- followed by application

Prefer:

```text
Concept
↓
Visual / interaction
↓
Prediction
↓
Explanation
↓
Small code interaction
↓
Exercise
```

over:

```text
Definition
↓
Paragraph
↓
Paragraph
↓
Example
↓
Exercise
```

## 4. Small mental models

Beginners should leave each concept with a simple mental model they can remember.

Avoid dumping formal definitions first.

Prefer:

```text
Problem
→ intuition
→ visual model
→ terminology
→ syntax
```

rather than:

```text
Formal definition
→ syntax
→ examples
→ explanation
```

Technical terminology is still important, but it should be attached to something the learner already understands.

### Always reconnect the metaphor to its standard term

A metaphor that never gets named is a trap: the learner builds a real, working intuition (a "box," "one home," a "room with a locked door") but never learns the word the rest of the world uses for it — the term an interviewer, a job description, a Stack Overflow answer, or the official docs will actually use. They understand the concept and still fail to recognize it outside the course.

Apply the test: _if this learner were asked in an interview to "declare a variable," would they instantly connect that phrase to the moment they experienced here?_ If the honest answer is no, the term is missing, not just the definition.

Concretely:

- Introduce the metaphor and build intuition with **zero** jargon first (per the `Problem → intuition → visual model` sequence above).
- The moment the metaphor turns into real syntax is the right place to name it — e.g., the beat that reveals `let playerName = "Alex";` for the "box" the learner just built is where "this box is called a **variable**, and writing this line is called **declaring** one" belongs. Don't leave the term implicit just because the metaphor is doing the emotional work.
- Reinforce the term again at the moment the learner has just done it themselves (a completion/success message, a handoff beat's success line) — the term lands better right after the felt experience than only once, in passing, during theory.
- **The thing a term names must be on screen when the term is said.** A payoff reading "that symbol is an operator," shown while only boxes and a bare glyph were visible, pointed at nothing. Reveal the real line first, then name the term _beneath_ it. Unfamiliar symbols work the same way: a footnote saying "`*` is ×" meant nothing to a learner who had only ever seen `+`. Show the symbol doing something instead (tap `*` and watch `12 * 4` become `48`).
- This is a content-authoring discipline, not a beat-kind or UI concern — no component change is needed, just making sure the standard term actually gets said somewhere the learner sees, tied explicitly to the metaphor that taught it.

---

# Interaction Budget

Not every concept deserves the same amount of theory or interaction. Match the depth of teaching to the difficulty and beginner confusion associated with the concept. Read this before authoring or editing theory for a topic.

## The core danger: overbuilding the pedagogy

Prediction is good, so it is tempting to add prediction everywhere. Animation is good, so it is tempting to animate everything. Interaction is good, so it is tempting to make every screen require interaction. Beginner explanation is good, so it is tempting to explain every tiny detail.

Applied uniformly, these good instincts produce an exhausting experience. Ironically, it can become **less** engaging than a YouTube tutorial, because the learner is technically "interacting" but really thinking: _"Just let me learn the damn thing."_

> **Interaction is not automatically engagement.** A button click is not learning. An animation is not learning. A prediction question is not learning. They are only useful when they change the learner's understanding.

Stated as a rule:

> **Use the richest interaction that improves understanding, not the richest interaction you can build.**

The operational test for the top of that range — when a concept earns a full running application with a real bug in it, rather than a small exercise: **is the wrong mental model surprising, silent, and consequential in production?** All three, not one.

`primitive-types-2` earns the live cart because a quoted quantity satisfies all three: `"2" + 1` gives `"21"` (surprising), nothing throws (silent), and the customer is charged ₹105,289 (consequential). Most concepts hit none of the three — nothing about them is startling, nothing hides, nothing breaks — and a small exercise teaches them better. Reaching for a cart-sized treatment there spends several minutes of the learner's attention on a distinction that would have landed in ninety seconds.

Do not try to build "the best possible way for everyone to learn JavaScript." Decide whose learning problem this concept-level decision is solving, and accept that a maximal interactive treatment is wrong for most concepts. The goal is not to minimize screens. The goal is to minimize unnecessary cognitive and interaction load.

## Level 1 — Light

For concepts that are straightforward once seen. The learner already understands the underlying idea from daily life.

Examples: `+`, `-`, `*`, `/`, simple variable declaration, basic `console.log`.

Use a small explanation and perhaps one interaction. Roughly **30–60 seconds**. A `handoff` straight into code is fine.

## Level 2 — Moderate

For concepts where beginners commonly make mistakes. The learner already understands the concept from life (multiplication, division, comparisons) but needs to see how it behaves inside code.

Examples: comparison operators, assignment vs. equality, array indexing, object property access, function parameters, return values.

Use: explanation + visual interaction + prediction + small practice. Roughly **1–2 minutes**.

## Level 3 — Deep

For concepts where a weak mental model causes problems later — where beginners reliably build wrong mental models even after being told the answer.

Examples: `&&`, `||`, `!`, truthy/falsy, `=` vs `===`, `null` vs `undefined`, scope, reference vs. value, callbacks, `map`/`filter`, arrays + objects, async/await, state-related reasoning later in React.

This is where the full interaction budget belongs: deliberate visual explanations, multiple beats, simulations, interactive comparisons. Spend the effort here, not everywhere.

## Applying this

- Before writing theory for a topic, explicitly decide: Level 1, 2, or 3 — and let that decision, not habit, determine the number of beats.
- Do not reach for `simulation`, `collide`, `machine`, multi-step `predict` chains, etc. for Level 1/2 concepts just because the primitive exists.
- A topic list like "Operators — 14 exercises — estimated 2 hours" is a warning sign, not a badge of thoroughness. Most operators are Level 1 or 2.
- When unsure which tier a concept belongs to, ask: _does a beginner already have a working mental model for this from outside programming?_ If yes, it's Level 1 or 2. If beginners routinely get this wrong even after being told the answer, it's Level 3.

---

# Product Scope & Endpoint

The course has a defined endpoint. It does not end at "learned React" (too vague — React is effectively endless), and it is not a traditional comprehensive JavaScript course. It ends at:

> The learner can independently build and deploy a reasonably complete frontend application using JavaScript and React.

> **Scope update (planned):** the learner builds one **full-stack** project, so the endpoint widens to include a real backend (a server, a database, and an API the frontend calls) that the learner writes, and to shipping it the way a company team does. The stack is HTML, CSS, JS, React and Next.js, Node.js API endpoints, SQL on Supabase, Git and GitHub (regular commits throughout), and deploying to Vercel. Frontend still comes first, with the backend arriving after the frontend capstones. Where the paragraph below says frontend only, or lists backend work as out of scope, this update wins. Nothing backend is designed or authored yet. Do not start it without being asked.

This is a **junior frontend capability** bar — not "employable professional," not "knows everything." Concretely: _I can build small-to-medium frontend applications independently, understand most beginner/intermediate React docs and tutorials, and keep learning without needing a structured course for every next step._

## Cut JavaScript aggressively

Do not teach JavaScript like a standalone JavaScript course. For every JavaScript topic, ask:

> Will this meaningfully help the learner understand or build with React?

If yes, teach it in the main path. If no — or it's advanced/rarely needed for an early React developer — it does not belong in the main path, even if it's a real JavaScript feature.

**In scope (shows up directly in React code):** variables, primitive values, objects, arrays, functions, practical-level scope, conditionals, practical-level loops, array methods (`map`/`filter`/`find` especially), destructuring, spread/rest, template literals, modules, async JavaScript (promises, `async`/`await`), fetching/handling API data.

**Explicitly out of the main path** (may exist as optional/advanced content, but not required to reach the course's outcome): advanced JS internals, deep prototype-chain knowledge, complex closure patterns, generators, advanced performance optimization, React internals, custom renderers, advanced state-management architecture, Redux as a mandatory topic, complex testing architecture, SSR internals, React Server Components internals, advanced bundler configuration, TypeScript, and other post-course topics. (Next.js is in the path; see the scope update above.)

Applying this to operators, as a worked example: `+ - * /` and comparisons (`> < >= <= === !==`) and logical operators (`&& || !`) are high priority because they appear constantly in React conditions (`{isLoggedIn && <Dashboard />}`, `{score > 100 ? <Winner/> : <Player/>}`). Bitwise operators and `%` are low priority — real JavaScript, but not fundamental to React-readiness, so they should not receive an elaborate learning experience (see [Interaction Budget](#interaction-budget) above).

## Bridging JavaScript to React

Even while teaching JavaScript, occasionally show where a pattern is going, without teaching the React syntax yet:

```text
const players = ["Alex", "Sam", "John"];
```

can gesture toward:

```text
{players.map((player) => <Player name={player} />)}
```

with a line like "you'll use this pattern later when rendering lists in React." This creates a felt sense of progression instead of a hard "JavaScript course: COMPLETED. Now forget that, welcome to React."

## Why React (the transition moment)

Do not introduce React because the syllabus says so. The strongest transition is earned: the learner builds something in vanilla JavaScript, feels the pain of manually keeping UI in sync with changing data (`state changes → manually update UI → more UI → more complexity`), and _then_ React is presented as the answer to a problem they've already lived through — not as the next chapter.

---

# Course Structure

> **Legacy (pre-pivot).** This phase sequence describes content and scope, not the learner flow. The learner flow is project-first.

The course launches as a JavaScript + React frontend development course. JavaScript should cover what is necessary to become competent enough to understand and build React applications. Do not attempt to turn the JavaScript section into an exhaustive encyclopedia of the language. Low-priority JavaScript features that are not necessary for beginning React development can be minimized or deferred.

The course progresses through:

```text
Phase 1 — Programming Foundations
Phase 2 — Browser / DOM
Phase 3 — Async JavaScript / APIs
Phase 4 — Why React
Phase 5 — React Foundations
Phase 6 — Real React Application Development
```

Each phase should have milestone projects along the way, not just one capstone at the very end — see [Running Application / Story](#running-application--story) and [Applied Practice](#applied-practice-mini-builds-build-challenges-capstones).

**Phase 1** establishes the JavaScript mental models required before moving into browser APIs and React. Later phases should be documented separately as they're designed.

---

# Curriculum Philosophy

## Separate three things

Do not conflate these when designing curriculum:

1. **The curriculum progression** — what the learner needs to learn, in order (see [Course Structure](#course-structure)).
2. **The learning context** — the small app/story used to make one concept or a short run of concepts concrete.
3. **The capstone projects** — vertical slices of a growing application, one per milestone (see [Applied Practice](#applied-practice-mini-builds-build-challenges-capstones)).

## Context strategy

A single fictional world should **not** be forced across the entire course. Contexts have a lifespan — the context exists to make a concept easier to understand, not to preserve narrative consistency.

For early JavaScript concepts, a player/game context is useful because it makes abstract values and logic tangible: player name, level, score, online/offline, rewards, access, actions. This context is intentionally simple.

As the learner becomes capable of working with real application-shaped data, the context should shift toward a frontend application/store. The learner should feel that they are gradually moving toward building something resembling a real frontend application.

Do not preserve a game context simply for narrative consistency if it starts becoming less useful pedagogically. Ask, per topic: _"How long is this context useful before it starts becoming artificial?"_ When it stops helping, change it.

A small player/game context remains useful for early Foundations-phase topics (variables, operators, conditions), but it should not be stretched to cover `useEffect`, API fetching, complex forms, or application architecture — those phases should use contexts that look like real frontend applications (dashboards, product lists, forms, data-driven features).

**The story has to make the concept's rule necessary, not just decorate it.** Operators exercise 1 first used a coin purse and told the learner to "leave her starting coins untouched." That constraint was arbitrary, because nothing in the story needed the old value, and beginners couldn't relate to it. A receipt fixed it: a receipt prints every line, so overwriting the subtotal visibly loses a line it has to show. If a constraint only exists because the task says so, look for the everyday context where it's obvious.

### 70/30 rule

Roughly:

- **70%** of exercises can live inside a shared, currently-relevant context.
- **30%** may use other familiar real-world contexts when they teach a concept more clearly.

Do not force every concept into a single metaphor. Clarity comes first.

## Running Application / Story

The course should progressively move toward a tangible frontend application. The learner should not feel like they are jumping between completely unrelated coding puzzles. The broader narrative should feel like:

```text
Learn JavaScript
      ↓
Build small pieces
      ↓
Understand application data
      ↓
Build application features
      ↓
Combine features
      ↓
Build a real frontend application
      ↓
Understand why React exists
      ↓
Rebuild/extend the application with React
```

The running application is not necessarily implemented in one continuous technical codebase from the very beginning. The learning **context** is what should remain coherent.

The course should **not** feel like:

```text
Learn JavaScript for weeks
        ↓
Finally build something
```

Instead:

```text
Learn concept
↓
Use concept
↓
Build small thing
↓
Learn next concept
↓
Extend capability
↓
Build another feature
↓
Learn next concept
↓
Extend application
```

The learner should repeatedly experience: _"I just learned something, and now I can use it to make something work."_ This is a major product principle.

---

# Applied Practice: Mini Builds, Build Challenges, Capstones

There are three levels of applied work, used in increasing order of independence as the course progresses:

## Mini Build

Used primarily in earlier topics.

Purpose: give the learner a small, achievable win in a real, familiar context right after learning a concept. "Guided" means the scenario, the variable names, and the scope are handed to the learner — not multi-step architecture decisions yet. It does **not** mean the starter code should already model the specific decision the exercise exists to test (e.g. which primitive representation to use, which keyword to reach for). A Mini Build should still require the learner to apply what theory just taught — see [Starter code must not hand over the concept being taught](#starter-code-must-not-hand-over-the-concept-being-taught).

Examples: Player Welcome, Player Profile, Player Reward System, Game Access Gate, Game Actions, Reward Processor, Inventory, Player Data.

## Build Challenge

Used once the learner has enough JavaScript knowledge to combine concepts.

Purpose: start asking the learner to make implementation decisions. The task should describe the desired behavior while gradually reducing explicit instructions about the exact code structure.

Examples: Leaderboard, Player Search, refactoring an existing build, splitting code into modules.

## Capstone philosophy

Capstones should **not** be giant projects that appear only after an enormous amount of theory. A capstone is:

> A meaningful product feature that proves the learner can combine previously learned concepts.

The first capstone should be small. It should **not** be "build an entire Amazon clone." It should be "you've learned enough JavaScript to build your first real application feature." Capstones should become progressively larger throughout the course, and the overall product should eventually be built through multiple vertical slices:

```text
Learn
↓
Small feature
↓
Learn
↓
Another feature
↓
Learn
↓
Extend application
↓
Capstone
↓
Extend application
↓
React
↓
Real frontend application
```

This prevents the learner from having to wait until the end of the JavaScript curriculum before experiencing application development.

## Capstone vs. exercise

An exercise may say:

> Create a function called `calculateTotal`.

A capstone should instead say:

> The cart should display the correct total when products and quantities change.

The capstone should intentionally leave decisions to the learner: function boundaries, variable names, data flow, implementation structure, which JavaScript concepts to combine. However, the capstone should **not** introduce an artificial difficulty spike — the learner should already have encountered every underlying concept it requires.

## Later capstone philosophy

> **Legacy (pre-pivot).** In the current architecture, projects are the course and the Buy Box is Project 1 on a journey of project slots; later projects are not designed yet.

The first capstone is only the beginning. The application should progressively grow through additional vertical slices, e.g.:

```text
Capstone 1
Cart

      ↓

Browser / DOM

      ↓

Capstone 2
Interactive Store UI

      ↓

Async / APIs

      ↓

Capstone 3
Real Product Data

      ↓

React

      ↓

Capstone 4+
React Store Application
```

Exact later capstones are defined in later roadmap documents. The important principle: capstones should appear frequently enough that the learner repeatedly experiences building something real. Do not make the learner wait until the end of an entire technology section before allowing them to build.

---

# Exercises

## Exercise philosophy

Exercises should progress from:

```text
Recognition
↓
Recall
↓
Application
↓
Combination
↓
Independent problem solving
```

"Early exercises may be more explicit" means more explicit about **structure** — e.g. the exact function name to declare, or which variable names to use — while the learner still supplies the underlying logic or representation themselves. It does not mean an early exercise can pre-format the specific decision the exercise exists to test. If theory just taught "which values need quotes," the very next exercise must still require the learner to decide that per value — not present a starter line that has already made the decision for them (see [Starter code must not hand over the concept being taught](#starter-code-must-not-hand-over-the-concept-being-taught)).

Later exercises should increasingly describe the desired behavior rather than dictate the implementation. For example:

- Early: _Create a function called `calculateTotal`._
- Later: _The cart should show the correct total when the quantity changes._

This progression is important. The learner should gradually move from _"I know what syntax to write"_ to _"I know how to solve a problem with code."_

Exercises should be **sequential**, not a random collection of questions. Each exercise should prepare the learner for the next one. Increase difficulty gradually, and avoid introducing several new concepts at once unless the learner has already encountered each one independently.

## Exercise structure

A normal exercise should generally contain:

- a clear task
- starter code where appropriate
- a small, understandable goal
- a precise checklist the check script can judge unambiguously
- immediate visual feedback where useful
- contextual hints
- AI-assisted help when the learner is stuck
- a meaningful completion state

Exercises should not unnecessarily introduce concepts that have not yet been taught. Do not make an exercise difficult merely to make it "challenging." Difficulty should come from applying the concepts being learned.

The task should answer: _"Why am I writing this code?"_ without requiring the learner to understand the entire program.

## `task` and `checklist` must not leak the implementation

`TopicTask.task` and `TopicTask.checklist` are the goal the learner is building toward. Tapping Task does not open a second screen: the workspace dims and the coach shows the current goal on the page itself. This is not a stylistic detail; it changes what's safe to write in each field:

- `task` and `checklist` describe the **outcome/behavior** the learner must produce. Never name the specific function, method, or syntax to use here — that's the thing the exercise is supposed to test recall of. Writing it where the learner is supposed to be recalling it hands over the answer before they have a chance to retrieve it themselves.
- Explicit syntax belongs in a theory beat, or in help the learner asks the coach for. Being explicit there is fine — the learner asked for it.

Good pattern (`console-log-4`): `task: 'The player scores 9 points, then earns 6 bonus points. Show their total score.'`, `checklist: ['Output is 15']` — describes the outcome, leaves both the arithmetic and the tool (`console.log()`) for the learner to supply.

Bad pattern (caught and fixed in `console-log-2`/`console-log-3`): `task: 'Print your name using console.log()'`, `checklist: ['Used console.log()']` / `['Used two separate console.log() calls']` — states the exact syntax right where the learner is supposed to be recalling it.

This applies even to early, explicitly-scaffolded exercises (see the progression above) — "early exercises may tell the learner what to write" refers to the _starter code_ and _hints_ **when introducing syntax for the first time**, not to naming the answer inside `task`/`checklist`, and not to letting starter code silently pre-format the specific decision (representation, keyword, structure) that the exercise exists to test once theory has already taught it. See below.

## Starter code must not hand over the concept being taught

When an exercise's job is to test whether the learner can apply a concept the theory beat _just_ taught — as opposed to walking them through brand-new syntax for the first time — the starter code must not already model the correct answer in the shape the learner needs to produce. A starter line like `const isOnline = false;`, where the task is just "change `false` to `true`," hands over the exact thing being tested (do booleans get quotes?) before the learner ever has to decide. That turns the exercise into "find this value, replace it, keep the punctuation," which a learner can pass by pattern-matching alone, with zero engagement with the rule theory just taught.

This is distinct from a guided teaching moment (e.g. a `blueprint`/`handoff` beat sequence introducing the very first `let`/`const` declaration), where typing the exact syntax alongside the learner _is_ the point — see the caveat above. The test: did theory already teach this specific decision? If yes, the exercise that immediately follows must require the learner to make that decision themselves, from a starter that doesn't already show it.

Two concrete techniques:

- **State the scenario in plain language, not in code-shaped hints.** Describe facts about a familiar, everyday context (a shopping cart, a sign-up form, a profile) in prose — "they're starting at level 5," not `level = 5` shown anywhere nearby — so the learner has to translate the fact into the right representation themselves.
- **Bait the concept's known misconception.** If beginners commonly get a concept wrong in a specific, predictable way (quoting a number, quoting `true`/`false`), phrase the exercise so that mistake is a live possibility, not something the starter code already prevents by construction. An exercise that can't be failed by the mistake it's teaching against isn't testing understanding — it's testing whether the learner can copy-paste.

The same rule scales up: in a real-app exercise, locking one or two lines of a file is the identical mistake wearing different clothes — see [Locking: by file, never by line](#locking-by-file-never-by-line).

The AI-checklist grader (see [Code Execution & AST Utilities](#code-execution--ast-utilities)) catches the mistake at Submit if `task.checklist` actually names the constraint (e.g. "`isOnline` is a real boolean, not a string") — the missing piece is usually the starter code quietly foreclosing the mistake before the learner ever gets the chance to make it. The Run-time visualization matters just as much here: see [The visualization must encode the concept, not just the values](#the-visualization-must-encode-the-concept-not-just-the-values) below — if the exact mistake the exercise now invites (e.g. `isOnline = "true"`) gets silently coerced into looking correct on Run, the learner never sees the consequence, and only finds out at Submit.

## Theory must not hand it over either

The same leak can happen one step earlier. A `handoff` or `predict` that writes the exact line the next exercise asks for turns the editor into transcription: the learner types a line they've already been shown twice.

When the exercise is a **build**:

- give theory a different scenario, or different numbers, from the exercise (Operators exercise 1's theory uses pasta at ₹260 × 3; the exercise is a margherita at ₹320 × 2);
- make the handoff's blank a _different_ line of the same shape.

A **bug hunt** is the exception. There is nothing to transcribe, so its theory can work the exercise's real lines and numbers (see [Theory steps must be real lines of the exercise's code](#theory-steps-must-be-real-lines-of-the-exercises-code)).

---

# Feedback Philosophy

Feedback should be immediate and meaningful. The code editor should not be isolated from the result.

Prefer:

```text
Learner changes code
↓
Run
↓
Visual state changes
↓
Learner sees consequence
```

over:

```text
Submit
↓
Correct / Incorrect
```

For example:

```text
coins = coins + reward
```

should ideally result in a visible change to the game's coin balance. The learner should see that code is not merely text — it changes state. This creates the connection _"I wrote this → the application changed,"_ one of the core differentiators of the platform.

Use a theory beat, or the running app beside the code, whenever a concept benefits from seeing program state.

## Success-screen design

Every exercise pass fires the same `CelebrationMoment` overlay from `TopicTask.celebration`. Keep this universal; don't build a second success surface.

`celebration.headline` is the coach's short "you just did X" line. `celebration.subline` explains why it matters, in one sentence. `celebration.teaser` previews what's coming next. Author all three for an exercise that closes out a concept.

**Never hero-echo the learner's own output as giant text.** This was tried (a 5xl/6xl display of the first printed output line) and removed everywhere — it only reads well when the output _is_ a bare value (a printed name), and breaks the moment the output is a composed sentence (`"Welcome, HI!"` blown up to hero size looks bloated, not celebratory, and there's no reliable way to tell "bare value" from "sentence" from the output text alone). Use the checkmark + badge + headline/subline pattern instead, for every exercise, without exception.

---

# Theory → Exercise relationship

Theory and exercises are not separate products. They form one learning loop.

Preferred flow:

```text
Problem
↓
Interactive theory
↓
Prediction
↓
Visual explanation
↓
Tiny application
↓
Coding exercise
↓
Immediate visual result
↓
Next problem
```

The exercise should often be a direct continuation of what the learner just discovered in theory. Avoid: _Theory about X → random exercise about Y._

---

# AI Coach

The AI Coach is a core part of the learning experience. It should behave like a tutor, not an answer generator.

Primary help modes include: _Give me a hint_, _Why is my code wrong?_, _Explain this differently_, _What is this task asking?_, _Ask a question_.

The coach should generally preserve the learner's opportunity to solve the problem. Avoid immediately providing complete solutions unless the learning design explicitly calls for it.

Good tutoring progression:

```text
Nudge
↓
Hint
↓
Explain misconception
↓
More specific guidance
↓
Solution if necessary
```

The learner should retain ownership of the solution.

The coach should use the learner's current code and task context when explaining mistakes. Error explanations should connect:

```text
What happened
↓
Why it happened
↓
Where it happened
↓
What the learner should think about next
```

## Coach personality

The coach should feel: encouraging, clear, patient, non-judgmental, concise when the learner is stuck, curious rather than preachy. Avoid long lectures when a small hint would be enough.

---

# Beginner cognitive load

Always ask:

> "What does a beginner have to hold in their head right now?"

Reduce unnecessary cognitive load. Avoid introducing:

- Multiple new syntax forms simultaneously
- Unnecessary terminology
- Large starter files
- Irrelevant implementation details
- Abstract examples when a concrete example works
- Long explanations before interaction

When a concept is difficult, decompose it into smaller experiences.

---

# Beginner-First Design

The platform is optimized for beginners first. When choosing between beginner clarity and intermediate speed, choose beginner clarity.

However, this does **not** mean making everything slow. The platform should allow experienced users to move faster where possible without compromising the default beginner journey. Potential future mechanisms include: skip theory, jump directly to exercises, condensed explanations, revisit concepts. But these should be secondary — do not redesign the core curriculum around an unknown intermediate audience. User behavior and retention data should determine whether the experience needs significant intermediate-oriented changes later.

---

# Contextual Learning

Whenever possible, concepts should answer: _"Why would I ever use this?"_

For example, do not teach:

> `filter()` is an array method that creates a new array containing elements that satisfy a condition.

Instead:

```text
You have 20 players.

You only want players who are online.

How would you get them?
```

Then introduce `players.filter(...)`. The concept should emerge as a solution to a problem.

The learner should progressively understand:

```text
Values
↓
Variables
↓
Logic
↓
Functions
↓
Collections
↓
Structured data
↓
Transforming data
↓
Application features
↓
Browser interaction
↓
APIs
↓
React
```

The curriculum should therefore not treat JavaScript as a collection of unrelated language features. It should teach JavaScript as the reasoning layer underneath frontend applications.

---

# Curriculum sequencing

Before introducing a concept, ask:

1. What does the learner already know?
2. What new problem does this concept solve?
3. Why would the learner naturally need it at this point?
4. Can the learner see the problem before being shown the syntax?
5. Can the concept be experienced interactively?
6. Can it immediately be applied in code?
7. Does the next exercise naturally follow from this one?

Avoid teaching concepts merely because they appear in a JavaScript checklist. The curriculum should optimize for **understanding and progression**, not topic coverage.

---

# Product Differentiation

The platform is not trying to beat YouTube by having more information. It should beat passive video learning through:

- Structured progression
- Interactive theory
- Prediction
- Immediate experimentation
- Real-time visual feedback
- Small achievable exercises
- Purposeful, right-sized learning contexts (see [Curriculum Philosophy](#curriculum-philosophy))
- Contextual AI coaching
- Learning from mistakes
- A sense of progression and accomplishment

The core loop is:

```text
Problem
↓
Visual / Story
↓
Interaction
↓
Prediction
↓
Tiny Aha
↓
Code
↓
Immediate feedback
↓
Accomplishment
↓
Next problem
```

---

# Architecture

A **Yarn-workspaces + Turborepo monorepo**. `apps/web` is a Next.js 16 App Router app (pages are client components; server code is the API route, `proxy.ts`, and `@coding-coach/ai/server`). Everything reusable lives in `packages/*` as TypeScript source that Next compiles (`transpilePackages` in `apps/web/next.config.ts`). Supabase holds sign-in and progress, PostHog holds analytics, and the coach calls OpenAI from the server only.

## Where is where

```text
apps/web/                  routes and wiring only
  app/layout.tsx  providers.tsx  auth.ts  globals.css
  app/learn/page.tsx       /learn?topicId=capstone-1-result-card; Submit in useSubmitReview.ts, the intro in useLearnIntro.ts
  app/api/ai/[feature]/    POST /api/ai/coach-help and /api/ai/course-intro
  app/ingest/              PostHog proxy
  proxy.ts  instrumentation-client.ts  public/  scripts/tour-voice.mjs

packages/                  import as @coding-coach/<name>, entry is src/index.ts
  config/      tsconfig.base/next, eslint, prettier
  ui/          Button, Icons, CodeBlock, MarkdownRenderer, motion
  sandbox/     pure logic, no React: src/preview/ (previewRuntime, projectFiles), src/grading/ (checks, ast),
               src/hints/ (source and starter hints), tourAwaits
  analytics/   PostHog: events.ts (every event and its properties), browser track(), /server
  content/     src/projects/ one folder per app (quizme/: the mock app, its targets, the course intro,
                 and one folder per lesson or project, named by topic id: html-1-tags/, capstone-1-result-card/),
                 plus topics.ts (the registry), routes.ts (ids and paths), tourFiles.ts (tour helpers)
               src/lessons/ theory lessons; src/types/ exercise, beats, tour, intro and lesson types
  ai/          index: wire types, browser client, course-intro tools. /server: askModel, askObject, prompts, coach-help, course-intro
  coach-core/  the coach's voice and face: CoachSpeech, CoachAvatar, CoachContext, DemoNarrator
  coach/       src/tour/ (tour player + pointer), src/goals/, src/help/ ("Stuck? Ask me", lesson detour),
               src/courseIntro/ (the course intro's player), src/shell/ (the coach strip's parts)
  theory/      TheoryFlow; src/beats/ one file per beat; src/parts/ pieces a beat draws with
  workspace/   AppWorkspace wires the pieces, with WorkspaceHeader and useCoachStrip beside it: src/editor/ (Monaco, hover rings, ids, tour landing),
               src/preview/ (the iframe, its pane, live/stopped status, console), src/project/ (drafts, saved files, file edits),
               src/review/ (hidden checks, feedback panel, celebration)
  data/        Supabase client, config, progress. /proxy is the server session refresh
```

## Where each feature lives

A feature often spans several packages because of the dependency order below. To find all of one feature, start here.

| Feature                                                 | Files                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Course intro (the finished QuizMe app, before Lesson 1) | script, mock app and targets in `content/src/projects/quizme/`, types in `content/src/types/intro.ts`; tools in `ai/src/courseIntroTools.ts`, model call in `ai/src/server/courseIntro*.ts`; player in `coach/src/courseIntro/`                                                                                                                                   |
| A project or lesson (content)                           | `content/src/projects/quizme/<topic-id>/`; registered in `projects/topics.ts`, its id and path in `projects/routes.ts`                                                                                                                                                                                                                                            |
| Tour (the coach builds the page step by step)           | steps in the project's own file, types in `content/src/types/tour.ts`, `filesAt` in `projects/tourFiles.ts`; player in `coach/src/tour/`; what it waits for in `sandbox/src/tourAwaits.ts`; voice from `apps/web/scripts/tour-voice.mjs` into `public/audio/tour/`                                                                                                |
| Build and Submit                                        | `workspace/src/AppWorkspace.tsx` wires it; the preview in `workspace/src/preview/`, saving and file edits in `workspace/src/project/`; grading and its result in `workspace/src/review/`, with `sandbox/src/grading/`; a task graded by the coach (`appProject.review`) goes through `ai/src/server/submitReview.ts` from `apps/web/app/learn/useSubmitReview.ts` |
| Hints and starter repair                                | `sandbox/src/hints/`                                                                                                                                                                                                                                                                                                                                              |
| "Stuck? Ask me"                                         | `coach/src/help/`; `ai/src/server/coachHelp.ts` and `coachHelpPrompt.ts`; `apps/web/app/api/ai/[feature]/route.ts`                                                                                                                                                                                                                                                |
| The goal on the page (Task button)                      | `coach/src/goals/`                                                                                                                                                                                                                                                                                                                                                |
| The coach strip and header                              | the strip's parts in `coach/src/shell/`; which moment it shows, and ⌘K, in `workspace/src/useCoachStrip.tsx`; the header in `workspace/src/WorkspaceHeader.tsx`; voice, face and the demo beat's narrator (`DemoNarrator`) in `coach-core`                                                                                                                        |
| Theory lessons                                          | content in `content/src/lessons/`; player in `theory/src/TheoryFlow.tsx`, `beats/`, `parts/`                                                                                                                                                                                                                                                                      |
| The learn page's flow                                   | `apps/web/app/learn/page.tsx`; what Submit does with the results in `useSubmitReview.ts`; when the course intro shows in `useLearnIntro.ts`                                                                                                                                                                                                                       |
| Landing page                                            | `apps/web/app/_landing/`. Its hero walkthrough (`heroWalkthrough.ts`, `useHeroWalkthrough.ts`) is its own thing, not the lesson tour                                                                                                                                                                                                                              |
| Sign-in and progress                                    | `apps/web/app/auth.ts`, `apps/web/proxy.ts`, `packages/data`                                                                                                                                                                                                                                                                                                      |

Words that name one thing each, so a search finds all of it:

- **course intro**: the finished QuizMe app shown before Lesson 1 (`courseIntro`, `useCourseIntro`). Nothing else is called "intro".
- **tour**: a scripted run of the coach in the workspace (`useTour`). Its kinds: `build` (the lesson's own tour), `help`, `bridge`, `courseIntro`.
- **walkthrough**: the landing page's hero demo (`heroWalkthrough.ts`).
- **demo**: the `demo` theory beat, narrated by `DemoNarrator`.

Dependencies run one way, and a package never imports one to its right:
`config` → `ui`, `sandbox`, `analytics` → `content` → `ai` → `coach-core` → `theory` → `coach` → `workspace` → `apps/web`. (`data` only needs `next` and Supabase.)

## Where new code goes

| You're adding                              | Put it here                                                                                                                                                                                                                                                                                   |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A project, or a theory lesson              | `packages/content/src/projects/quizme/<topic-id>/` or `/lessons`                                                                                                                                                                                                                              |
| A field on an exercise, beat, or tour step | `packages/content/src/types/exercise.ts`                                                                                                                                                                                                                                                      |
| A theory beat                              | its type in `content/src/types/beats.ts`, a component in `packages/theory/src/beats`, a case in `TheoryFlow.tsx`                                                                                                                                                                              |
| A piece of the editor                      | `packages/workspace/src/<editor, preview, project or review>/`, wired in `AppWorkspace.tsx`                                                                                                                                                                                                   |
| Pure preview or grading logic (no React)   | `packages/sandbox/src`                                                                                                                                                                                                                                                                        |
| Coach UI                                   | `packages/coach/src` (voice, avatar, speech: `coach-core`)                                                                                                                                                                                                                                    |
| A button, icon, or animation constant      | `packages/ui/src`                                                                                                                                                                                                                                                                             |
| An AI feature                              | mode block (task and reply format only; `askObject` puts the master prompt before it) and feature in `packages/ai/src/server`, schema in `ai/src/types.ts`, register in `app/api/ai/[feature]/route.ts`, browser call in `ai/src/client.ts`                                                   |
| An analytics event                         | its name and properties in `packages/analytics/src/events.ts`, sent with `track()` (browser) or `trackServer()`                                                                                                                                                                               |
| A Supabase read or write                   | `packages/data/src`                                                                                                                                                                                                                                                                           |
| A page or an API endpoint                  | `apps/web/app/<route>/page.tsx` or `apps/web/app/api/<name>/route.ts`                                                                                                                                                                                                                         |
| A fixed value (string, timing, limit, id)  | the owning package's `src/constants.ts` (`apps/web/app/constants.ts`; the app's on-screen name and domain in `content/src/constants.ts`); in `ai`, server-only values go in `src/server/constants.ts` and browser ones in `src/constants.ts`; cross-package ones are exported from its barrel |
| An app-wide switch                         | `apps/web/app/auth.ts`                                                                                                                                                                                                                                                                        |
| A dev script or static asset               | `apps/web/scripts/` or `apps/web/public/`                                                                                                                                                                                                                                                     |

A package exposes only what its `src/index.ts` exports; import other packages by `@coding-coach/<name>`, never by deep path. The only subpaths are declared in a package's `exports`: `ai/server` and `analytics/server` (server only), `data/proxy` (for `proxy.ts`), and `content/routes` (ids and paths without loading the lessons, for `proxy.ts` and the landing page). A new export used by another package goes in that barrel. If nothing fits, ask before creating a new package or folder.

## Code conventions

- **One home per thing.** Before writing a helper, look for it; never copy one. Shared pieces already have homes: `EASE` in `packages/ui/src/motion.ts`, button styles as `Button` variants, icons in `packages/ui/src/Icons.tsx`, progress in `packages/data/src/progress.ts`, the coach's shared prompt in `packages/ai/src/server/masterPrompt.ts`, with each feature's mode block beside it (`coachHelpPrompt.ts`, `courseIntroPrompt.ts`).
- **Names say what the thing is.** Components `PascalCase.tsx`, named after their main export (one main component per file). Hooks `useThing.ts`. Other modules `camelCase.ts`. Topic files use the topic id. Prefer a concrete name (`AppWorkspace`, `TourPointer`) over a generic one (`Layout`, `utils`, `helpers`, `shared`).
- **"Onboarding" means the sign-up flow only.** The capstone's coach walkthrough is the **tour** (`appProject.tour`, `useTour`, `TourPointer`).
- **Imports.** Across packages only through `@coding-coach/<name>`; relative paths inside a package; `@/` only inside apps/web.
- **No dead code.** Delete unused exports, props, state and branches rather than keeping them "for later". Git has the history.
- **Comments explain a decision or a non-obvious constraint, and stay true.** Do not narrate what the code does, and do not add a `// ───` label that only names a region. When code changes, fix or delete the comments it touched. No commented-out code.
- **Types live with their owner.** Content types in `packages/content/src/types/`, AI wire types in `packages/ai/src/types.ts`, a component's own props beside it. No `any`, except Monaco objects (with an `eslint-disable` line).
- **AI calls.** Prompts never live in components or browser code. Model calls go through `askModel` (raw text, used by coach-help) or `askObject` (structured output via the AI SDK, used by course-intro); new features use `askObject`. Every reply is validated with zod before use. Browser calls resolve `null` on failure, and the UI tells the learner plainly instead of guessing.
- **Errors.** Services catch their own errors and return `null` or an empty value, so callers don't wrap them in try/catch again.
- **Analytics.** PostHog events and their properties are `snake_case` (`input_tokens`, not `inputTokens`) and are declared in `packages/analytics/src/events.ts`; `track()` only accepts a declared event with its declared properties.
- **Colors.** Every colour is a design-system token in `globals.css` (see [Styling](#styling-the-design-system) and `docs/design-system.md`). No raw hex and no raw Tailwind palette class (`emerald-400`, `sky-300`) in a component, except where a library can't read CSS variables (Monaco, an SVG illustration, a framer-motion color animation).
- **React Compiler lint rules** (`react-hooks/refs`, `set-state-in-effect`, `immutability`, `preserve-manual-memoization`). Patterns that satisfy them here:
  - derive state from the previous render rather than reading or writing refs during render or inside `useMemo`;
  - remount with `key` rather than resetting state in an effect;
  - make state decisions in event and message handlers, and keep effects for drawing and subscriptions;
  - hoist values like `point?.selector` into locals before using them as memo dependencies.
- **Before calling a change done:**
  - `yarn typecheck` (tsc with `--noUnusedLocals --noUnusedParameters`, every package) is clean;
  - `yarn lint` adds no new errors (older components have some already);
  - `yarn build` passes;
  - curriculum changes are verified as described under [Commands](#commands).

## Curriculum data

`packages/content` is the single source of truth for the Capstone 1 page and the theory lessons. Content decisions live there, not scattered through UI components.

Key types:

- `TopicTask`: an exercise with `task`, `checklist`, and optional `appProject` / `celebration` / `theory`.
- `Beat`: the union of interactive theory primitives (see Theory Beats below).
- `TheorySection`: holds `beats?: Beat[]`; every authored topic uses it.
- `ModuleTopic`: a topic's `theory?: TheorySection[]` and `exercises?: TopicTask[]`.

The Capstone 1 page is graded by driving the running app (see [Real-App Exercises](#real-app-exercises)): click the real button, read the real text. `checklist` names those outcomes. The check script is the grade.

---

# Theory Beats

Interactive theory is composed from small, reusable **beat** primitives rather than one monolithic article. Each `TopicTask`/`ModuleTopic`'s `theory[].beats` is a `Beat[]` sequence rendered by `packages/theory/src/TheoryFlow.tsx`.

Beat kinds (each with a matching component in `packages/theory/src/beats/`): `cause`, `predict`, `blueprint`, `memory-box`, `arena`, `lock`, `lock-pick`, `edit-lock`, `quotes-reveal`, `value-tap`, `collide`, `machine`, `mismatch`, `queue`, `eval`, `operate`, `reduce`, `ask`, `demo`.

`operate` is the Operators topic's defining picture — two values in their own boxes, an operator reading both, a new box born below with the result while the sources stay put — and it is built to carry every operator moment in the topic (`640 + 45`, `"₹" + 640`, `level >= 10`, `true && false`), because one picture for all of them _is_ the lesson. It shows **one** operation only.

`reduce` is for lines with more than one operator, and the learner does the work instead of watching it. The line stays in code form. A window frames the first two values, and everything to its right is blurred, because JavaScript can't see it yet. The learner answers one yes/no question about the pair ("is either side text?"), the pair collapses in place into its value, and the window slides right. This extends the `7 + 5 → 12` collapse the learner already met in the first topic's `eval` beat.

It replaced an `operate` variant that animated the result flying up into the next step. That was built, and it didn't explain anything: it showed _that_ the result carries, when the real misconception is that JavaScript pairs the values that "belong together" (a person reads `"₹" + 640 + 45` and sees 640 and 45). So `reduce` first asks the learner which two values get combined first, surfacing that belief. It then shows only two values at a time, and catches a wrong add/join call at the exact step where the misconception lives. The authored step results must match real evaluation; check them, don't assume.

**When a concept is about evaluation order, have the learner perform the evaluation.** An animation of the right answer shows what happens, but not why the learner's intuition was wrong.

Beginner testing then forced four more things on `reduce`, and they're general lessons:

- **Teach the rule before asking the learner to apply it.** The first version asked "is either side text?" without the theory ever having _established_ that text on either side means join and two numbers means maths. So exercise 2 now opens with a `machine` beat that states the rule, and only then asks the learner to use it.
- **An instruction belongs in the coach line.** "Tap two" written as small text under the code went unread. It is now the coach line itself, with a tap counter, and only tappable things pulse.
- **Every choice shows what it does to the pair in front of the learner.** "Join" and "add" read as synonyms until each button shows its own outcome (`"₹640" + 45 → "₹64045"` beside `→ 685`).
- **Animate the mechanism, not a fade.** A number joined with text gains quotes first, the pieces slide together, and the quotes between them drop out. A maths step becomes a column sum. And end on a picture (what you expected beside what JavaScript did, with the step that made text marked), not a sentence to decode.

## Theory beside the real app (`mirror`)

When an exercise has a real app (`appProject`), its theory beats can show that **same app** beside them, read-only, and script it step by step. The Subtotal row lights when the `"₹" + 640` lane runs, and the confirmation fills in "Ram paid ₹640…" as the learner collapses that pair. A beginner should never have to picture the screen they're reasoning about, and should never have to map a drawn stand-in onto the real one a minute later.

- Beats author `mirror.at`: a list of `{ when, set, point, flash }` entries keyed to milestones the beat emits (`start`, `lane-N`, `step-N`, `done`).
- `TheoryAppMirror` renders the exercise's own files and applies the entries through the preview runtime's `set` / `point` / `flash` commands. It sits in its own column, so it stays put while beats change (the "nothing moves" rule).
- It remounts per beat and replays that beat's milestones on a freshly loaded app, so going back never leaves a later beat's state behind.
- Scripted text in the mirror is an illustration, and it must stay honest: every selector it touches should exist in the real `index.html`, and every value it shows should be what the real line would produce. Verify both, don't eyeball them.

## Theory steps must be real lines of the exercise's code

Showing the real app beside theory still left it **feeling disconnected from the code**. The beats worked on bare values (`"₹" + 640 + 45`, `640 + 45 + " paid"`) that the file never contains. The step from theory to `currency + subtotal + delivery` in `script.js` then had to happen in the learner's head, and some of the beat lines weren't in the file at all.

So when an exercise has a real app:

- **Every expression a beat works on is a line the learner will actually open.** A `mirror` entry's `code: { line, expr }` boxes that expression in a `script.js` excerpt shown above the app, drawn in the same style as the beat's own working window. Lines are matched by content, not line number.
- **Values carry their variable names.** A `reduce` line opens _as written_ (`subtotal + delivery`), and each variable flips to its value with its name kept above it. Machine lanes label their operands the same way. JavaScript reading a variable's value is the step between the file and the maths, so the learner should watch it happen.
- **Be honest about what JavaScript actually has on its left.** Inside a sentence-building line, nothing is evaluated on its own: by the time it reaches `currency`, the left side is already `"Order placed! Ram paid "`. The beat shows that as a first value labelled _the sentence so far_, rather than pretending `currency + subtotal + delivery` stands alone.
- **Connect what's about the code; leave illustrations alone.** This is additive. Anchor the beats that work on the file's own lines, and add a beat drawn from the file where it helps (exercise 2's Total line, where the same two amounts are added _before_ any text arrives, which is why that row is right and the message is wrong). But a beat or visual that is an illustration rather than a line of the file stays exactly as it was. Exercise 2's bare `"₹" + 640 + 45` beat is an illustration like this, and it isn't anchored to the file. (An earlier pass removed that exercise's illustration beats _for not being in the file_, and that was wrong: they were never claiming to be.) A beat that names no code shows just the app, with no code panel.
- **Once the rule has landed, stop re-asking it.** Exercise 2 used to ask "is either side text?" at every step of three separate `reduce` beats, so the learner kept re-proving a rule they already had. It now runs one discovery (`machine`: add vs join), one manipulation (`reduce` on `"₹" + 640 + 45`: predict, tap the first pair, then each `+` collapses on a button press with no question, ending on the step trail), and one transfer (`predict` on Ram's real line: where does it first become text?). The model to leave the learner with is _the result of each step becomes the next value_, not "if either side is text, it joins."

`TheoryFlow` moves between beats with a plain cross-fade: no slide, and no celebration overlay between beats, because the win belongs in the beat's own content. When the current beat authors a `mirror` and the exercise has an `appProject`, it adds the project column beside the beat. The last beat's completion returns the learner to the Capstone 1 page. Every authored `TheorySection` has `beats`; there is no legacy fallback.

`predict` and `operate` also accept an optional `panel`: a small receipt-style artifact (`RowPanel`) shown beside the question, so a question about something on screen is asked next to that thing. It's the drawn stand-in for a lesson without a real app. Where there is one, `mirror` shows the real app instead.

To add a new beat kind:

1. Add its interface to `packages/content/src/types/beats.ts` and include it in the `Beat` union.
2. Create the component in `packages/theory/src/beats/`.
3. Register it in `TheoryFlow.tsx`'s beat-kind switch.

---

# Real-App Exercises

Some exercises should not be a snippet in a box. `TopicTask.appProject` gives the learner a genuine front-end app — `index.html`, `styles.css`, `script.js` in real file tabs — rendered in an iframe by `AppWorkspace`. **Nothing on screen is drawn by us.** The product appears because their markup says so; its buttons work because their JS wired them.

## Why this exists: the synthetic gap

The first version of the shopping-cart debugging exercise had the learner editing `let total = price * quantity;` while a React component (`CartApp.tsx`) read those values out of `variableTimeline` and drew a cart. The `+` button did not exist in their code at all — taps were faked by appending a snippet and re-running.

So when the coach said _"this cart is already shipping, there's a bug in it,"_ that was a fiction. It didn't feel like fixing a production bug because it wasn't one. If an exercise claims the learner is working on a real product, **the code they are editing has to actually be that product.**

## When to use which mode

|         | theory beat                                                                      | `appProject` real app          |
| ------- | -------------------------------------------------------------------------------- | ------------------------------ |
| teaches | something **invisible** — what's in the box, is it locked, how a value travelled | working in a **real codebase** |
| where   | a lesson the coach can open                                                      | a QuizMe screen                |
| example | a memory box, an operator collapsing                                             | the card the learner builds    |

Do not replace a theory beat with the real app when the picture is the teaching. A running DOM cannot show a memory box or a padlock, and those are precisely the things beginners get wrong. Use the real app where the point is the experience of real software.

## Locking: by file, never by line

An editable region of one or two lines is an arrow pointing straight at the bug — the learner doesn't search, they just look at what they're allowed to touch. Lock whole **files** instead (`readOnly: true`), which is also how a real repo feels: some of it isn't yours. Twenty lines of open `script.js` with several plausible suspects is a real search; one editable line is a formality.

Corollary: **difficulty belongs in the search, not the fix.** Real production bugs are usually a one-character change found after an hour of hunting. Keep the fix small; make the finding earned — a file long enough not to take in at a glance, decoys that could plausibly be the culprit (a legitimately-quoted `const currency = "₹"` sitting beside a wrongly-quoted `let quantity = "2"`), and a symptom that doesn't name its own cause.

## Submit runs `check` against a fresh copy

`check` is a script run against a **fresh hidden copy** of the app, so a learner who has been clicking around can't skew their own result (and its synthetic clicks can't reach the coach or the console — messages are filtered by source). It drives the real DOM: click the real button, read the real text. That script is the grade. A hardcoded literal that merely looks right has to fail it.

**The app has to have an interaction that changes its inputs, and `check` has to use it.** The pattern is read → click → read again:

```ts
out.push({ label: '…all three fill in', pass: amount('#toPay') === 685 });
document.querySelector('#add').click(); // the customer orders one more
out.push({ label: '…all three move', pass: amount('#toPay') === 1005 });
```

A typed-in answer survives the first assertion and dies on the second. `detail` states the symptom and never the expected value.

## Breaking the app is allowed; being stuck is not

`script.js` is fully editable, so the learner can absolutely blank the product — and that's real. What matters is that they find their own way back, the way they will in any editor: undo. `AppWorkspace` tracks two states:

- **stopped** (threw, or rendered nothing) — the status dot in the browser bar goes red, and the Console prints the real error message and line in red, then one line of tip with the undo shortcut for their machine (⌘Z or Ctrl+Z, with the redo shortcut beside it)
- **live** — green

There is no banner and no recovery button. The error shows where a developer looks, it does not interrupt the learner, and a beginner is let struggle a little: they may find the fix on their own. A button that only calls undo teaches nothing about the shortcut they will use every day, and a one-click restore would throw their work away. When the same error comes back on three loads in a row, _Stuck? Ask me_ pulses: the coach, not a notice, is how a beginner gets unstuck. An empty project the learner is still writing stays quiet.

## The code and the app must be visibly one thing

Hover any line and the element it paints gets a ring — an HTML tag's own id, every element a CSS rule matches, and in JS the rows a variable eventually reaches. The map comes from the learner's own code (`workspace/src/editor/codeMap.ts`), so nothing is authored per exercise and a rename still works.

- **Unresolvable means silent.** Mapping is by name, not true scope. A selector built at runtime, or a file that doesn't parse mid-keystroke, rings nothing (the last good map is kept while they type).
- **Hover rings, never fingers.** Hovering is "look here." The finger is reserved for "press here." Hover never scrolls the learner.

The preview frame is sized to the app it renders (the runtime reports its height), not fixed — a fixed 340px once clipped the one row an exercise was about.

## The console is part of the exercise

The preview forwards the learner's own `console.log` into a panel in the workspace. This is not a convenience — it's the point. "Print the value and look at it" is the most real debugging habit there is, and `console.log` is the very first thing the course teaches, so a debugging exercise is where it stops being a toy. Output going to a devtools panel they've never opened would be worthless.

Related: a real DOM shows `21`, plain. It does not tell you the value is a string. That forces inspection instead of reading the type off the screen.

---

# Coach Walkthroughs

The Capstone 1 page opens with `appProject.tour`: the workspace loads with the app already running, the rest of the screen fades back, and the coach walks the learner through it. `useTour` plays the steps; `TourPointer` draws the pointer. A `demo` beat uses `DemoNarrator` the same way, under the finished page, before the learner builds.

## Two jobs, one mechanic

- **Bug demo** — the learner taps the app's real button and the app really breaks. Ends by pointing at the file: _"find it, fix it, then tap + again to prove it."_
- **Requirement brief** — the coach points out the facts of a half-built screen the way a client would (_"one margherita at ₹320, and he's asked for two"_), the learner presses the button that exposes the gap, and the feature they have to write is one they just watched fail to happen.

The brief exists because a requirement handed over as a paragraph of prose is the wrong shape for this work. These exercises are not maths problems with the numbers renamed — they are _"here is a screen, here is what the client wants, work out what that means in code."_ Reading that off a wall of text is a different, harder, and less real task than being shown it. So the task text says what outcome to produce, and the coach does the explaining, pointing at the actual rows as it goes.

A brief where the learner only presses Continue is a slideshow. **At least one beat must be theirs** — pick the interaction that makes the gap undeniable (applying the coupon and watching the amount owed not move), not an arbitrary tap.

## Principles

Each of these was arrived at by getting it wrong first:

- **The learner acts; the coach narrates.** A beat with `await: 'tap'` does not advance until they press the app's own button. "I broke it" is a completely different memory from "I watched it break." The coach asks — it never taps for them.
- **The coach lives in the bottom strip, never a floating card.** `CoachDock` sits under the editor and preview, so it never covers the code or the page the learner is reading. Only the pointer (ring, hand, trail) moves.
- **Nothing moves.** An earlier version flew the product from the side panel to centre stage. It was unreadable, and it broke the learner's map of the screen ("where did it go / where did it come back to"). The product stays exactly where it will live for the rest of the exercise; the room dims around it instead.
- **Dim everything except the product, the coach, and the code the coach is talking about.** Those are the attention. The tour dims the regions it is not on. Fading the preview would hide the thing the coach is pointing at.
- **A pointing finger only on something tappable.** A ring says "look here"; a finger says "press here." A finger on a number a beginner can't press is an instruction they will try to follow.
- **Beat economy.** The first draft took five button presses and two taps to demonstrate one bug the learner had just been taught. It shipped at three beats. Ask of every beat: does this change their understanding, or is it ceremony?
- **Hand off explicitly.** End by saying what to do next and how they'll know it worked — _"the bug is in `script.js`. Find it, fix it, then tap + again to prove it."_ Never end on a rhetorical question the product can't receive an answer to ("what do you think is going on? I'm all ears") — there is no input, and it reads as nonsense.
- **A half-built app must render, not throw.** A brief opens on an app whose feature is missing, so every unwritten value has to print as a dash rather than crash or show `undefined`. Give it a `show()` helper and let the blanks read as blanks — the receipt then doubles as a progress bar while the learner works, filling in line by line instead of staying dead until everything is right.

# Learn Page Flow

## The Capstone 1 page is desktop-only

The build needs the product on screen beside its code. On a narrow viewport the learner gets `DesktopOnlyNotice`. Do not try to make the editor work on mobile — the whole point is code and product side by side, and there is no room for both.

---

`/learn?topicId=capstone-1-result-card` is the main walkable project page (Lesson 1 at `/learn?topicId=html-1-tags` is the other). Any unknown `topicId` is replaced with it. The flow is:

```text
Opening demo, when the exercise has theory
↓
Tour
↓
Build in the real files
↓
Watch the preview
↓
Submit
```

Implementation, in `app/learn/page.tsx`:

1. Reads `topicId` and, if it is unknown, redirects to `capstone-1-result-card`.
2. The exercise is the first task on `capstone1ResultCard`.
3. Theory, when the exercise has it, renders via `TheoryFlow`. Finishing it returns to the editor.
4. The editor is `AppWorkspace`: the learner's HTML, CSS, and JS, saved to reload the preview.
5. **Submit** runs `appProject.check` against a fresh hidden copy of that app. A failure shows the failed checks beside the preview. A pass shows `CelebrationMoment`.
6. "Stuck? Ask me" calls `/api/ai/coach-help`. The model coaches; it does not grade.

Do not force unnecessary "Continue" screens. Every transition should earn itself through an interaction, a meaningful explanation, a prediction, an observation, a decision, or a change in code.

---

# Code Execution

The learner's page runs in a preview iframe. `sandbox/src/preview/previewRuntime.ts` is injected before their script: it forwards `console` output and errors, reports clicks, draws the coach's ring, and runs the check script against the real DOM.

`sandbox/src/grading/ast.ts` swaps values into the learner's top-level declarations and leaves every other line untouched. `withInputs(code, facts, order)` finds them by the number the task gave them, so any variable name works, and Submit uses it to grade one page against several orders.

The grade is the check script, not a model. `checklist` is what that script reports. Failed checks become the issues shown beside the editor (`CoachingIssue` in `sandbox/src/grading/checks.ts`).

---

# Concept visuals

A theory beat should answer: _"What invisible thing is happening that would otherwise be difficult for a beginner to see?"_ Variables changing, a value moving through an operation, a condition choosing a branch. Do not add decorative animation — animation should communicate the idea.

When the point is working in a real codebase, use [Real-App Exercises](#real-app-exercises) and let the learner's own HTML/CSS/JS render the product.

## The picture must encode the concept, not just the values

Apply this test before shipping a beat:

> **Would this picture look different if the learner had the wrong idea?**

If it would look identical either way, it is displaying values, not teaching. Show the wrong choice looking wrong, show the journey rather than only the endpoint, and let a derived value land after the values it depends on.

---

# Styling: the design system

**The design system is the single source of truth for every screen, and it lives in [`docs/design-system.md`](docs/design-system.md).** Read that file before writing or changing any UI. Its tokens live in `apps/web/app/globals.css`, its primitives in `packages/ui`, and the doc holds every token, the reserved-colour rules, typography, spacing, radius, component specs and the avoid-list.

**If a screen needs a colour, size, radius, shadow or treatment the system does not define, do not invent it in the component. Ask first, then add it to `globals.css` and `docs/design-system.md`, and only then use it.** Keep the two in agreement in the same change.

Non-negotiables, in short (the doc has the full rules):

- Every colour is a token. No raw hex, no raw Tailwind palette class (`emerald-400`), no new colour without a functional reason.
- Reserved colours: progress violet is progress only, success green is Run and success only, danger red is errors only, the coach gold marks only what the coach is doing and is used small.
- Type, spacing and radius come from the scale. No arbitrary `[px]` sizes or spacing.
- Buttons are `Button` / `buttonClass`, icons come from `packages/ui/src/Icons.tsx`.
- Legacy dark tokens, raw palette classes and `legacy-*` button variants remain only in the theory beats and a few `/learn` shell pieces (listed in the doc's Migration status); do not use them in new code.

---

# Commands

```bash
yarn dev        # Start dev server at localhost:3000 (turbo, apps/web)
yarn build      # Production build
yarn typecheck  # tsc in every package
yarn lint       # ESLint for the whole repo
```

`yarn test` runs vitest in `packages/content` (the HTML exercise's check and hints, in jsdom). Everything else is **verified, not eyeballed**, using throwaway scripts run from the repo root (where `jiti` resolves) and deleted afterwards:

- Load the Capstone 1 page and the theory lessons through `jiti` and check every authored claim against real JavaScript: `predict` answers, `reduce` steps and choice previews, and `machine` lane results.
- **Real-app exercises:** run `script.js` against a minimal DOM shim and replay `check`. The untouched starter must fail, every reasonable fix must pass, and a hardcoded answer must fail.
- **Theory that mirrors an app:** replay each beat's milestones against the real `script.js` and `index.html`. Every selector must exist, every `code` anchor must match exactly one line, and every named value must equal that variable's real value.

---

# Development Principles

## Prefer simplicity

This is an educational product. Complexity in the implementation should not exist merely because the underlying technology allows it.

Prefer: deterministic behavior, local execution, straightforward state, reusable components, explicit curriculum data.

## Protect the learning experience

When implementing a feature, ask:

1. What does the learner need to understand?
2. What misconception could occur?
3. Can the learner see what is happening?
4. Can they interact with it?
5. Should they predict before seeing the result?
6. Does this interaction actually teach something?
7. Is the exercise asking them to apply the concept?
8. Does the exercise prepare them for the next concept?
9. Does this fit the beginner's mental model?

Do not optimize only for engineering elegance. The product exists to teach.

## Curriculum/content

- Beginner-first. Teach one concept at a time. Build sequentially.
- Prefer problem-first teaching.
- Use prediction before revealing results whenever appropriate.
- Make theory interactive. Connect theory directly to the following exercise.
- Choose a learning context sized to how long it stays useful (exercise / module / capstone) rather than forcing one world across the whole course.
- Use realistic contexts rather than abstract syntax drills.
- Bias topic selection toward what a learner will actually need for React; do not teach a JavaScript feature just because it exists (see [Product Scope & Endpoint](#product-scope--endpoint)).
- Give the learner frequent small wins. Avoid passive Continue-heavy flows.
- Do not add exercises merely to increase exercise count.
- Exercises may be removed, merged, reordered, or added when doing so improves learning.
- Do not preserve an existing exercise simply because it already exists if it is redundant or pedagogically weak.
- Apply feedback where it applies. When a change is prompted by one concern, don't remove or rewrite nearby approved content that the concern doesn't touch. If something nearby seems to conflict, flag it instead.

## Code/validation

- Submit runs the exercise's `check` script. Write `checklist` entries as the outcomes that script reports — they are the grading criteria, one per goal.
- Avoid unnecessary backend complexity.
- Keep code execution simple and predictable.
- Code conventions (file placement, naming, the React Compiler lint patterns) are in [Architecture](#architecture).

## UI/interaction

- Visual and interactive by default.
- Every animation/interaction should have a learning purpose.
- Prefer immediate visual feedback.
- Make code changes visibly affect the application state when practical.
- Avoid unnecessary screens and clicks.
- Avoid long passive explanations.
- Keep beginner cognitive load low.

## AI coach

- Coach the learner toward the answer rather than immediately giving it.
- Prefer hints, questions, diagnosis, and alternative explanations.
- Explain errors in beginner-friendly language.
- Escalate help progressively.
- Preserve learner ownership of the solution.

---

# Avoid These Patterns

Do NOT:

- turn theory into long documentation
- add interactions purely for novelty
- force every concept into the same fictional context
- make every concept equally detailed
- make every exercise artificially difficult
- introduce advanced syntax before its purpose is clear
- force beginners to wait until the end of a phase to build something
- create giant capstones that combine too many new concepts
- optimize the primary flow for intermediate users at the expense of beginners
- create repeated passive "Continue" screens
- use AI to immediately solve every learner problem
- use console output when a visual representation would teach the concept better
- add backend complexity when browser execution is sufficient
- tell the learner they're fixing a real product while they edit code that doesn't render it
- lock an exercise down to the one or two lines containing the bug
- move a UI element to draw attention to it when dimming everything around it would do
- have the coach perform the interaction the learner should be performing themselves
- hand a real-world requirement over as a wall of prose when the coach could point at it on the running screen
- ship a real-app exercise whose app has no interaction, leaving a hardcoded answer no way to fail
- let a theory beat pre-write the exact line the following build exercise asks for
- name a term, or introduce a symbol, while the thing it refers to isn't on screen
- give a story a constraint that the context itself doesn't make necessary

---

# Important Instruction for Curriculum Work

When creating or modifying a topic, do **not** begin by asking:

> "How do we teach this JavaScript syntax?"

Instead ask:

> "What problem would a beginner naturally encounter that makes this concept necessary?"

Then design:

```text
Problem
↓
Story / context
↓
Interactive theory
↓
Prediction
↓
Observation
↓
Mental model
↓
Code
↓
Exercise
↓
Visible result
↓
Next problem
```

The objective is not to make the learner remember syntax.

The objective is to make the syntax feel like the **obvious tool for solving a problem they already understand** — and, increasingly, a problem they will recognize again once they reach React. See [Product Scope & Endpoint](#product-scope--endpoint) for how this bounds topic selection.

---

# Current Product Goal

The immediate product goal is:

> Build a compelling beginner-first JavaScript + React learning experience where learners repeatedly experience the transition from understanding a concept to using it to build real frontend functionality.

The learner should gradually move from:

```text
"I don't understand this code."
```

to:

```text
"I understand what this code is doing."
```

then:

```text
"I can write this myself."
```

and eventually:

```text
"I can look at a frontend requirement and figure out how to build it."
```

That progression is more important than maximizing the number of JavaScript features covered.
