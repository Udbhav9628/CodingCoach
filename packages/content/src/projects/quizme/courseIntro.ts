import type { IntroLessonStep, IntroStep } from '../../types';
import { INTRO_FIXED_FILES, INTRO_FORM_FILES, INTRO_STUCK_FILES } from './courseIntroFiles';

// The course intro, spoken the way a good tutorial teacher talks, for learners who read English as a second
// language: plain everyday words, short sentences, one idea at a time, and no slogans. It opens on the promise
// (becoming a full stack developer), shows QuizMe as the way there, then the lesson screen and the coach. Each
// stage step names the screen it starts on (the app is reset to its sample data there), so any step can be
// jumped to. Cue words time the animation and the instructor's hand to the line as it is said, so they stay
// together at any speed. A cue word is found by its first appearance in the line.

/** The stage: the promise, the four parts, and QuizMe itself, in the preview across the workspace. */
export const COURSE_INTRO_STEPS: IntroStep[] = [
  {
    id: 'qm-promise',
    chapter: "What you'll learn",
    view: 'home',
    scene: 'promise',
    voice:
      'Hi, welcome! In this course, you will build a complete web app. From start to end, on your own. Someone who can do that is called a full stack developer. And by the end, that will be you.',
    cues: [
      { word: 'From start' },
      { word: 'on your own' },
      { word: 'full stack' },
      { word: 'that will be you' },
    ],
  },
  {
    id: 'qm-four-parts',
    chapter: "What you'll learn",
    view: 'home',
    scene: 'fourParts',
    voice:
      'So, what is inside a web app? Every web app has four parts. First, the front end. This is what you see on the screen: the text, the buttons, the forms. Second, the back end. When you click a button, the real work happens here, out of sight. Third, the database. This is where the app keeps its data, like your account and your orders. And fourth, deployment. An app on your laptop only works for you. Deployment puts it on the internet, so anyone with the link can open it. Think of a food delivery app, a train booking app, or a chat app. Each one is made of these same four parts. Your own idea will be too.',
    cues: [
      { word: 'First, the front end' },
      { word: 'Second, the back end' },
      { word: 'Third, the database' },
      { word: 'And fourth' },
      { word: 'Think of' },
      { word: 'food delivery' },
      { word: 'train booking' },
      { word: 'chat app' },
      { word: 'Your own idea' },
    ],
  },
  {
    id: 'qm-meet',
    chapter: 'See it',
    view: 'home',
    voice:
      "You won't learn this by only reading. You learn it by building something real. So together, we will build this app. It's called QuizMe. Say you have an exam coming up. You paste in your notes, and QuizMe turns them into a quiz. Then you share it with your class, and everyone plays. QuizMe is your practice project. What you really take away is the skill, so you can build any app you want. And this is not a video. It's the real app, running right here. You can click anything.",
    cues: [
      { word: 'build this app', actions: [{ do: 'hover', on: '#hero' }] },
      {
        word: 'paste in your notes',
        actions: [{ do: 'hover', on: '#howItWorks .how__col:nth-child(1)' }],
      },
      {
        word: 'turns them',
        actions: [{ do: 'hover', on: '#howItWorks .how__col:nth-child(2)' }],
      },
      {
        word: 'share it with your class',
        actions: [{ do: 'hover', on: '#howItWorks .how__col:nth-child(3)' }],
      },
      { word: 'not a video', point: '#heroSample' },
    ],
  },
  {
    id: 'qm-make',
    chapter: 'See it',
    view: 'home',
    voice:
      'Let me show you how it works. Riya is in second year, and her DBMS exam is next week. She types a name for her quiz. Her notes are already in this box. She clicks Generate. A few seconds later, ten questions are ready. She can still change any question before she shares it.',
    cues: [
      {
        word: 'Let me show',
        actions: [
          { do: 'click', on: '#heroMake' },
          { do: 'wait', ms: 600 },
        ],
      },
      {
        word: 'types a name',
        actions: [{ do: 'type', into: '#quizTitle', text: 'DBMS Unit 3' }],
      },
      {
        word: 'Her notes are',
        actions: [{ do: 'hover', on: '#notes' }],
      },
      {
        word: 'clicks Generate',
        // Generating takes a moment; the questions only exist once it has finished.
        actions: [
          { do: 'click', on: '#generateBtn' },
          { do: 'wait', ms: 1500 },
        ],
      },
      {
        word: 'change any question',
        actions: [{ do: 'hover', on: '#questionList article:first-child' }],
      },
    ],
  },
  {
    id: 'qm-publish-try',
    chapter: 'See it',
    view: 'review',
    point: '#publishBtn',
    voice: 'Now you try. Click Publish.',
    await: { tap: '#publishBtn', nudge: 'The Publish button is at the bottom of the screen.' },
  },
  {
    id: 'qm-published',
    chapter: 'See it',
    view: 'published',
    keep: true,
    point: '#quizLink',
    voice: 'The quiz is live. Riya copies this link and posts it in her class WhatsApp group.',
    cues: [{ word: 'copies', actions: [{ do: 'click', on: '#copyBtn' }] }],
  },
  {
    id: 'qm-play-try',
    chapter: 'See it',
    view: 'play',
    phone: true,
    voice: 'Her friends open the link on their phones. Try it yourself. Pick any answer.',
    cues: [{ word: 'Try it', actions: [{ do: 'click', on: '#startBtn' }] }],
    await: { tap: '[data-option]', nudge: "Click any answer. It's only practice." },
  },
  {
    id: 'qm-leaderboard',
    chapter: 'See it',
    view: 'result',
    phone: true,
    voice:
      'When everyone is done, they all see the leaderboard. So the whole class knows who came first.',
    cues: [{ word: 'leaderboard', point: '#leaderboard' }],
  },
  {
    id: 'qm-parts-in-quizme',
    chapter: 'See it',
    view: 'create',
    scene: 'partsInApp',
    voice:
      "Remember the four parts? Let's find them in QuizMe. When Riya clicks Generate, she is using the front end. Her notes go to the back end, and there, AI writes ten questions. The questions are saved in the database, so they are still there tomorrow. And her friend can open the quiz on a phone, from anywhere, because the app is deployed on the internet.",
    cues: [
      { word: 'clicks Generate' },
      { word: 'go to the back end' },
      { word: 'saved in the database' },
      { word: 'open the quiz' },
    ],
  },
];

const line = (text: string) => ({ say: text, voice: text });
const JS = 'script.js';
const MIN_LINE = 'const minNotes = 120;';
const TITLE_CHECK = 'if (title.value !== "") {';
const MAKER_CHECK = '} else if (maker.value === "") {';

/** The lesson screen: the editor and preview with QuizMe's Make a quiz form, one change of the learner's own,
 *  getting stuck and how the coach helps, and the coach that knows them. Played like a lesson's tour, on scratch
 *  code. The stuck part goes slowly, one thing per step, so the learner sees each way the coach helps. */
export const COURSE_INTRO_LESSON_STEPS: IntroLessonStep[] = [
  {
    id: 'qm-lesson-screen',
    chapter: 'How lessons work',
    files: INTRO_FORM_FILES,
    open: JS,
    at: { region: 'editor' },
    ...line(
      'This is the screen where every lesson happens. On the left is the code. On the right is the app that the code makes. Change the code, and the app changes too. Your files are here.',
    ),
    cues: [
      { word: 'On the left', at: { region: 'editor' } },
      { word: 'On the right', at: { region: 'browser' } },
      { word: 'Your files', at: { region: 'explorer' } },
    ],
  },
  {
    id: 'qm-your-turn',
    chapter: 'How lessons work',
    open: JS,
    at: { file: JS, line: MIN_LINE, part: '120' },
    ...line(
      "This code is from QuizMe's Make a quiz form. Riya's teacher has a request. She says 120 characters of notes is too little for a good quiz. She wants at least 200. This number decides it. Change 120 to 200, and watch the count under the notes.",
    ),
    cues: [
      { word: 'Make a quiz form', at: { app: '.card' } },
      { word: 'too little', at: { app: '#count' } },
      { word: 'This number', at: { file: JS, line: MIN_LINE, part: '120' } },
    ],
    await: {
      source: { file: JS, has: 'const minNotes = 200;' },
      nudge: line('Change only the number 120. Make it 200.'),
      nudge2: {
        ...line('Like this. Now look at the count.'),
        at: { app: '#count' },
        apply: { file: JS, from: MIN_LINE, to: 'const minNotes = 200;' },
      },
      success: {
        ...line(
          "See? The count now says 200, and it turned orange. Riya's notes are too short now, so she has to add more. You just changed a real app. Every lesson works like this. First, I build one small part of the app while you watch. You can pause me anytime and try things yourself. Then you build the same part again, on your own.",
        ),
        at: { app: '#count' },
      },
    },
  },
  {
    id: 'qm-stuck',
    chapter: 'When you get stuck',
    files: INTRO_STUCK_FILES,
    open: JS,
    at: { app: '.card' },
    ...line(
      'Now, what happens when you get stuck? Because you will. Everyone does. Here is the same form, and now Generate works. Riya has filled in everything. Click Generate.',
    ),
    cues: [{ word: 'Click Generate', at: { app: '#generate' } }],
    await: {
      tapApp: 'generate',
      nudge: line('The Generate button is at the bottom right of the form.'),
      success: {
        ...line('It says: Give your quiz a title. But the title is right there!'),
        at: { app: '#error' },
      },
    },
  },
  {
    id: 'qm-stuck-quiet',
    chapter: 'When you get stuck',
    open: JS,
    at: { region: 'console' },
    ...line(
      'And the console shows no error. Nothing is red. The code runs fine. It just does the wrong thing. A bug like this can keep a beginner stuck for hours.',
    ),
    cues: [{ word: 'wrong thing', at: { app: '#error' } }],
  },
  {
    id: 'qm-stuck-ask',
    chapter: 'When you get stuck',
    open: JS,
    at: { region: 'coach' },
    caption: 'You: "My title is there, but it says give your quiz a title."',
    ...line(
      "This is when you click Coach, up here. Tell me what happened, in your own words. You don't need the right technical words. I can already see your code and your screen.",
    ),
  },
  {
    id: 'qm-stuck-hint',
    chapter: 'When you get stuck',
    open: JS,
    at: { file: JS, line: TITLE_CHECK },
    caption: 'Hint: compare the sign in these two lines.',
    ...line(
      "But I won't just give you the answer. If I do, you won't learn. So first, a hint. Look at this line. Now look at the line below it. Look closely at the sign in each one.",
    ),
    cues: [
      { word: 'Look at this line', at: { file: JS, line: TITLE_CHECK } },
      { word: 'the line below', at: { file: JS, line: MAKER_CHECK } },
      {
        word: 'the sign in each',
        at: { file: JS, line: TITLE_CHECK, part: '!==' },
      },
    ],
  },
  {
    id: 'qm-stuck-explain',
    chapter: 'When you get stuck',
    open: JS,
    at: { file: JS, line: TITLE_CHECK, part: '!==' },
    caption: '!== means "is not"   ·   === means "is"',
    ...line(
      "Still not sure? Then I explain it another way. This sign means: is not. So this line says: if the title is not empty, show the error. That's the wrong way round. The line below uses the right sign.",
    ),
    cues: [
      { word: 'This sign', at: { file: JS, line: TITLE_CHECK, part: '!==' } },
      { word: 'wrong way round', at: { app: '#error' } },
      { word: 'line below', at: { file: JS, line: MAKER_CHECK, part: '===' } },
    ],
  },
  {
    id: 'qm-stuck-fix',
    chapter: 'When you get stuck',
    open: JS,
    at: { file: JS, line: TITLE_CHECK, part: '!==' },
    ...line('Now you fix it. Change the sign to three equals signs, like in the line below.'),
    await: {
      source: { file: JS, has: 'if (title.value === "") {' },
      nudge: line('Change only the sign in this line. !== becomes ===.'),
      nudge2: {
        ...line('Like this.'),
        at: { file: JS, line: 'if (title.value', part: '===' },
        apply: { file: JS, from: 'title.value !== ""', to: 'title.value === ""' },
      },
      success: line("That's the fix."),
    },
  },
  {
    id: 'qm-stuck-fixed',
    chapter: 'When you get stuck',
    files: INTRO_FIXED_FILES,
    open: JS,
    at: { app: '#generate' },
    ...line('Now click Generate again.'),
    await: {
      tapApp: 'generate',
      nudge: line('Click Generate, at the bottom right of the form.'),
      success: {
        ...line(
          "Writing questions. It works! And you found the bug yourself. I only showed you where to look. If a hint is not enough, I explain more. And if you're still stuck, we fix it together, step by step.",
        ),
        at: { app: '#generate' },
      },
    },
  },
  {
    id: 'qm-knows-you',
    chapter: 'When you get stuck',
    cover: { scene: 'knowsYou' },
    at: { region: 'browser' },
    ...line(
      "I also remember you. Which lessons you finished. Where you got stuck before, and what helped you get unstuck. So next time, I don't start from zero. And when you finish a lesson, click Submit for review. I read your code and tell you what to improve, in the same way: a hint first.",
    ),
    cues: [
      { word: 'Which lessons' },
      { word: 'stuck before' },
      { word: 'what helped' },
      { word: 'start from zero' },
      { word: 'Submit for review', at: { region: 'submit' } },
    ],
  },
  {
    id: 'qm-start',
    chapter: "Let's start",
    cover: { scene: 'start' },
    wide: true,
    ...line(
      "Step by step, you will learn all four parts. By the end, you can start with an empty folder and build your own app. All of it, by yourself, and put it online. We start with the front end, with HTML. You will build the page where Riya makes her quiz. Lesson one is short, so take your time. If you leave, your work is saved, and you come back to the same place. Ready? Let's start.",
    ),
    cues: [
      { word: 'all four parts' },
      { word: 'empty folder' },
      { word: 'put it online' },
      { word: 'We start' },
      { word: 'Ready?' },
    ],
  },
];

/** What the strip offers before the intro plays. */
export const COURSE_INTRO_START_LINE = "Hi, I'm your coach. Let me show you what you'll learn";

/** The questions offered as one tap, before the learner has thought of their own. */
export const COURSE_INTRO_QUESTIONS = [
  'Do I need to know any coding?',
  'What is full stack?',
  'What will I build in lesson 1?',
];

/** The four parts of every web app, as the intro's animations draw them. `what` is the question each part
 *  answers, in plain words. The tools are shown, not said: just their names, under the part they belong to. */
export const COURSE_PARTS = [
  {
    name: 'Front end',
    what: 'What you see and click on',
    tools: ['HTML', 'CSS', 'JavaScript', 'React', 'Next.js'],
  },
  {
    name: 'Back end',
    what: 'Does the work, out of sight',
    tools: ['Node.js', 'Next.js'],
  },
  { name: 'Database', what: "Keeps the app's data", tools: ['SQL', 'Supabase'] },
  {
    name: 'Deployment',
    what: 'Puts the app online for everyone',
    tools: ['GitHub', 'Vercel'],
  },
];
