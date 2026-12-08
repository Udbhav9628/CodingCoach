import type { IntroLessonStep, IntroStep } from '../../types';
import { QUIZME_SAMPLE, SUBMIT_LABEL } from '../../constants';
import { NOTES } from './quizmeApp';
import {
  INTRO_COUNT_CODE,
  INTRO_FIXED_FILES,
  INTRO_FORM_FILES,
  INTRO_STUCK_FILES,
} from './courseIntroFiles';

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
      "Hi! Here, you will build a complete web app, from start to end, on your own. That's what a full stack developer does. You'll learn it one small step at a time.",
    cues: [
      { word: 'from start' },
      { word: 'on your own' },
      { word: 'full stack' },
      { word: 'one small step' },
    ],
  },
  {
    id: 'qm-four-parts',
    chapter: "What you'll learn",
    view: 'home',
    scene: 'fourParts',
    voice:
      'Every web app has four parts. The front end: what you see. The back end: the work behind it. The database: where data is saved. And deployment: putting the app online, so anyone can open it. Other apps work the same way: food delivery, train booking, chat. And so will yours.',
    cues: [
      { word: 'The front end' },
      { word: 'The back end' },
      { word: 'The database' },
      { word: 'And deployment' },
      { word: 'Other apps' },
      { word: 'food delivery' },
      { word: 'train booking' },
      { word: 'chat' },
      { word: 'so will yours' },
    ],
  },
  {
    id: 'qm-meet',
    chapter: 'See it',
    view: 'home',
    voice:
      "You learn this by making a real app. We'll make this one together: QuizMe. Paste your notes, get a quiz, and play it with your class. This isn't a video. You can click anything and explore. It runs on sample data for now. When we build the back end with Node.js, you'll connect it to a real database.",
    cues: [
      { word: 'this one together', actions: [{ do: 'hover', on: '#hero' }] },
      {
        word: 'Paste your notes',
        actions: [{ do: 'hover', on: '#howItWorks .how__col:nth-child(1)' }],
      },
      {
        word: 'get a quiz',
        actions: [{ do: 'hover', on: '#howItWorks .how__col:nth-child(2)' }],
      },
      {
        word: 'play it with your class',
        actions: [{ do: 'hover', on: '#howItWorks .how__col:nth-child(3)' }],
      },
      { word: "isn't a video", actions: [{ do: 'click', on: '#heroSample' }] },
      { word: 'click anything', actions: [{ do: 'click', on: '[data-nav="home"]' }] },
    ],
  },
  {
    id: 'qm-make',
    chapter: 'See it',
    view: 'home',
    // Each sentence gives its typing time to finish: a later cue's actions stop the ones before them.
    voice:
      'Riya has a DBMS exam next week. She names her quiz. Then she adds her name. Then she pastes her notes. She clicks Generate, and ten questions are ready.',
    cues: [
      {
        word: 'Riya has',
        // The sample form opens filled in; emptied, it is seen being filled.
        actions: [
          { do: 'click', on: '#heroMake' },
          { do: 'set', into: '#quizTitle', text: '' },
          { do: 'set', into: '#makerName', text: '' },
          { do: 'set', into: '#notes', text: '' },
          { do: 'wait', ms: 500 },
        ],
      },
      {
        word: 'names her quiz',
        actions: [{ do: 'type', into: '#quizTitle', text: QUIZME_SAMPLE.title }],
      },
      {
        word: 'adds her name',
        actions: [{ do: 'type', into: '#makerName', text: QUIZME_SAMPLE.maker }],
      },
      {
        word: 'pastes her notes',
        actions: [{ do: 'paste', into: '#notes', text: NOTES }],
      },
      {
        word: 'clicks Generate',
        // Generating takes a moment; the questions only exist once it has finished.
        actions: [
          { do: 'click', on: '#generateBtn' },
          { do: 'wait', ms: 1500 },
        ],
      },
    ],
  },
  {
    id: 'qm-edit',
    chapter: 'See it',
    view: 'review',
    voice: 'If a question is wrong, she can fix it.',
    // The step's own actions, not a cue's: the step waits for them, so the line ending never cuts the typing off.
    actions: [
      { do: 'click', on: '[data-edit="0"]' },
      { do: 'wait', ms: 400 },
      {
        do: 'type',
        into: '#editQuestion',
        text: 'Which normal form removes partial dependency on a key?',
      },
      { do: 'click', on: '#saveEdit' },
    ],
  },
  {
    id: 'qm-publish-try',
    chapter: 'See it',
    view: 'review',
    // Riya's edit stays on screen.
    keep: true,
    point: '#publishBtn',
    voice: 'Your turn. Click Publish.',
    await: { tap: '#publishBtn', nudge: 'The Publish button is at the bottom of the screen.' },
  },
  {
    id: 'qm-published',
    chapter: 'See it',
    view: 'published',
    keep: true,
    point: '#quizLink',
    voice: 'Now she sends the link to her class WhatsApp group.',
    cues: [{ word: 'sends the link', actions: [{ do: 'click', on: '#whatsappBtn' }] }],
  },
  {
    id: 'qm-play-try',
    chapter: 'See it',
    view: 'chat',
    phone: true,
    voice: "Her friends open it on their phones. You're one of them now. Pick an answer.",
    cues: [
      {
        word: 'open it',
        actions: [
          { do: 'click', on: '#chatLink' },
          { do: 'wait', ms: 500 },
          { do: 'click', on: '#startBtn' },
        ],
      },
    ],
    await: { tap: '[data-option]', nudge: "Click any answer. It's only practice." },
  },
  {
    id: 'qm-leaderboard',
    chapter: 'See it',
    view: 'question',
    keep: true,
    phone: true,
    voice: 'Then the next question. Ten questions later, the whole class sees who came first.',
    cues: [
      { word: 'next question', actions: [{ do: 'click', on: '#nextBtn' }] },
      { word: 'Ten questions later', actions: [{ do: 'wait', ms: 300 }, { do: 'finish' }] },
      { word: 'the whole class', point: '#leaderboard' },
      { word: 'who came first', point: '#leaderboard .who:first-of-type' },
    ],
  },
  {
    id: 'qm-parts-in-quizme',
    chapter: 'See it',
    view: 'create',
    scene: 'partsInApp',
    voice:
      "You just saw all four parts. Riya clicked Generate on the front end. On the back end, AI wrote the questions. The database saved them. And because the app is deployed, her friends could open it anywhere. That's everything you'll learn here.",
    cues: [
      { word: 'clicked Generate' },
      { word: 'On the back end' },
      { word: 'The database saved' },
      { word: 'deployed' },
    ],
  },
];

const line = (text: string) => ({ say: text, voice: text });
const JS = 'script.js';
const TITLE_CHECK = 'if (title.value !== "") {';
const MAKER_CHECK = '} else if (maker.value === "") {';
const FIXED_CHECK = 'if (title.value === "") {';

/** The lesson screen: the coach writes a small part of QuizMe's Make a quiz form and changes it, so the editor
 *  and the preview explain themselves; then getting stuck and how the coach helps, and the coach that knows them.
 *  Played like a lesson's tour, on scratch code. The stuck part goes one thing per step, so the learner sees each
 *  way the coach helps. */
export const COURSE_INTRO_LESSON_STEPS: IntroLessonStep[] = [
  {
    id: 'qm-coach-writes',
    chapter: 'How lessons work',
    files: INTRO_FORM_FILES,
    open: JS,
    at: { region: 'editor' },
    type: { file: JS, code: INTRO_COUNT_CODE },
    ...line('Let me write one small part of QuizMe: the count under the notes.'),
  },
  {
    id: 'qm-request',
    chapter: 'How lessons work',
    open: JS,
    at: { app: '#count' },
    ...line(
      'Her teacher wants at least 200 characters, not 120. So I change this number. Now her notes are too short.',
    ),
    cues: [
      {
        word: 'change this number',
        at: { file: JS, line: 'const minNotes' },
        retype: { file: JS, from: 'const minNotes = 120', to: 'const minNotes = 200' },
      },
      { word: 'too short', at: { app: '#count' } },
    ],
  },
  {
    id: 'qm-how-lessons',
    chapter: 'How lessons work',
    open: JS,
    at: { region: 'editor' },
    editorScene: 'lessonFlow',
    ...line(
      "That's how it works here: I explain and show you first. Then it's your turn to build it, one piece at a time.",
    ),
    cues: [{ word: 'I explain' }, { word: 'your turn' }, { word: 'one piece' }],
  },
  {
    id: 'qm-stuck',
    chapter: 'When you get stuck',
    files: INTRO_STUCK_FILES,
    open: JS,
    at: { app: '.card' },
    ...line("But what if you get stuck? Let's see. Click Generate."),
    cues: [{ word: 'Click Generate', at: { app: '#generate' } }],
    await: {
      tapApp: 'generate',
      nudge: line('The Generate button is at the bottom right of the form.'),
      success: { ...line('It says: Give your quiz a title.'), at: { app: '#error' } },
    },
  },
  {
    id: 'qm-stuck-quiet',
    chapter: 'When you get stuck',
    open: JS,
    at: { app: '#title' },
    ...line('But the title is right there! And no error in the console.'),
    cues: [{ word: 'no error', at: { region: 'console' } }],
  },
  {
    id: 'qm-why-code',
    chapter: 'When you get stuck',
    open: JS,
    at: { region: 'editor' },
    editorScene: 'aiCode',
    ...line(
      "AI can write code for you. But you still have to tell it what to build, check that it's right, and fix it when it isn't. You can only do that if you understand the code.",
    ),
    cues: [
      { word: 'tell it what to build' },
      { word: "check that it's right" },
      { word: 'fix it when' },
      { word: 'understand the code' },
    ],
  },
  {
    id: 'qm-stuck-ask',
    chapter: 'When you get stuck',
    open: JS,
    at: { region: 'coach' },
    editorScene: 'askCoach',
    ...line('So you ask me, in your own words.'),
    cues: [{ word: 'ask me' }, { word: 'own words' }],
  },
  {
    id: 'qm-stuck-hint',
    chapter: 'When you get stuck',
    open: JS,
    scan: true,
    at: { region: 'editor' },
    caption: '!== means "is not"   ·   === means "is"',
    ...line(
      "I read your code and your screen. Here, a hint is enough. This sign means 'is not'. Compare it with the line below.",
    ),
    cues: [
      { word: 'This sign', at: { file: JS, line: TITLE_CHECK, part: '!==' } },
      { word: 'line below', at: { file: JS, line: MAKER_CHECK, part: '===' } },
    ],
  },
  {
    id: 'qm-stuck-fix',
    chapter: 'When you get stuck',
    open: JS,
    at: { file: JS, line: TITLE_CHECK, part: '!==' },
    ...line('Now you fix it. Make it three equals signs, like the line below.'),
    await: {
      source: { file: JS, has: FIXED_CHECK },
      nudge: line('Change only the sign in this line. !== becomes ===.'),
      nudge2: {
        ...line('Like this.'),
        at: { file: JS, line: 'if (title.value', part: '===' },
        apply: { file: JS, from: 'title.value !== ""', to: 'title.value === ""' },
      },
      success: line('Good.'),
    },
  },
  {
    id: 'qm-stuck-fixed',
    chapter: 'When you get stuck',
    files: INTRO_FIXED_FILES,
    open: JS,
    at: { app: '#generate' },
    ...line('Click Generate again.'),
    await: {
      tapApp: 'generate',
      nudge: line('Click Generate, at the bottom right of the form.'),
      success: {
        ...line(
          'It works, and you found it yourself. I help as much as you need. Sometimes a hint is enough. Sometimes we fix it together.',
        ),
        at: { app: '#generate' },
      },
    },
  },
  {
    id: 'qm-stuck-why',
    chapter: 'When you get stuck',
    open: JS,
    at: { file: JS, line: FIXED_CHECK },
    ...line('Quick question: why was it wrong?'),
    await: {
      choose: {
        options: [
          'The title box was empty',
          'The sign said "is not" instead of "is"',
          "JavaScript can't read the title",
        ],
        answer: 1,
      },
      nudge: line('Pick the answer you think is right.'),
      wrong: line(
        'Not quite. The title was there, and JavaScript read it fine. Look at the sign again.',
      ),
      success: line(
        "Right. In an interview, they won't ask you to type this line. They'll ask why it broke. You just answered that.",
      ),
    },
  },
  {
    id: 'qm-knows-you',
    chapter: 'When you get stuck',
    cover: { scene: 'knowsYou' },
    at: { region: 'browser' },
    ...line(
      `I also remember you: what you finished, where you got stuck, and what helped. So my help fits you. When you finish a task, click ${SUBMIT_LABEL}. I check your code, show you where it goes wrong, and how to make it better.`,
    ),
    cues: [
      { word: 'what you finished' },
      { word: 'where you got stuck' },
      { word: 'what helped' },
      { word: 'my help fits' },
      { word: SUBMIT_LABEL, at: { region: 'submit' } },
      { word: 'where it goes wrong' },
      { word: 'make it better' },
    ],
  },
  {
    id: 'qm-what-you-learn',
    chapter: "Let's start",
    cover: { scene: 'whatYouLearn' },
    wide: true,
    ...line(
      "Here, you won't memorise every tag, or type the same setup code again and again. Code you already know often comes ready. What you do learn is how the front end, back end and database connect, and how to read, write and fix the code that matters.",
    ),
    cues: [
      { word: 'memorise every tag' },
      { word: 'setup code' },
      { word: 'already know' },
      { word: 'how the front end' },
      { word: 'how to read' },
      { word: 'write' },
      { word: 'fix the code' },
    ],
  },
  {
    id: 'qm-start',
    chapter: "Let's start",
    cover: { scene: 'start' },
    wide: true,
    ...line(
      "Step by step, you'll learn all four parts, until you can build your own app from an empty folder and put it online. We start with the front end, on Riya's Make a quiz page. Your work is always saved. Ready? Let's start.",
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
    what: "Does the work you don't see",
    tools: ['Node.js', 'Next.js'],
  },
  { name: 'Database', what: "Keeps the app's data", tools: ['SQL', 'Supabase'] },
  {
    name: 'Deployment',
    what: 'Puts the app online for everyone',
    tools: ['GitHub', 'Vercel'],
  },
];
