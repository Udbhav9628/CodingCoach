import type { IntroLessonStep, IntroStep } from '../../types';
import { INTRO_PLAY_FILES, INTRO_RESULT_FILES } from './courseIntroFiles';

// The course intro, in plain English for learners whose second language it is: short sentences, everyday
// words, one idea a line. It opens on the promise (becoming a full stack developer), shows QuizMe as the way
// there, then the lesson screen and the coach. Each stage step names the screen it starts on (the app is reset
// to its sample data there), so any step can be jumped to. Cue words time the animation and the instructor's
// hand to the line as it is said, so they stay together at any speed.

/** The stage: the promise, the four parts, and QuizMe itself, in the preview across the workspace. */
export const COURSE_INTRO_STEPS: IntroStep[] = [
  {
    id: 'qm-promise',
    chapter: "What you'll learn",
    view: 'home',
    scene: 'promise',
    voice:
      "Hello! By the end of this course, you'll be able to build a complete web app. From start to end. On your own. That's what a full stack developer does. And that's what you'll become.",
    cues: [
      { word: 'From start' },
      { word: 'On your own' },
      { word: 'full stack' },
      { word: "you'll become" },
    ],
  },
  {
    id: 'qm-four-parts',
    chapter: "What you'll learn",
    view: 'home',
    scene: 'fourParts',
    voice:
      'Every web app has four parts. One: the screens you see and tap. This is the front end. Two: the part that does the work, behind the screen. This is the back end. Three: the place where data is saved. This is the database. Four: putting the app on the internet, so anyone can open it. This is called deployment. Learn these four, and you can make almost any app. A food order app. A booking app. A chat app. Or your own idea.',
    cues: [
      { word: 'One:' },
      { word: 'Two:' },
      { word: 'Three:' },
      { word: 'Four:' },
      { word: 'Learn these four' },
      { word: 'A food order' },
      { word: 'A booking' },
      { word: 'A chat' },
      { word: 'your own idea' },
    ],
  },
  {
    id: 'qm-meet',
    chapter: 'See it',
    view: 'home',
    voice:
      'You will not just read about this. You will learn by making a real app. This is the app we will make together. Its name is QuizMe. Exam coming? Paste your notes. QuizMe makes a quiz from them. Then your whole class can play it. QuizMe is only for practice. The real thing you take away is the skill. You can use it to build any app you want. And this is not a video. This is the real app. You can tap anything.',
    cues: [
      { word: 'This is the app', actions: [{ do: 'hover', on: '#hero' }] },
      {
        word: 'Paste your notes',
        actions: [{ do: 'hover', on: '#howItWorks .how__col:nth-child(1)' }],
      },
      {
        word: 'makes a quiz',
        actions: [{ do: 'hover', on: '#howItWorks .how__col:nth-child(2)' }],
      },
      {
        word: 'whole class',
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
      'Let me show you. Riya names her quiz DBMS Unit 3. She puts her notes here. She taps Generate. In a few seconds, ten questions are ready. She can change any question before she shares it.',
    cues: [
      {
        word: 'Let me show',
        actions: [
          { do: 'click', on: '#heroMake' },
          { do: 'wait', ms: 600 },
        ],
      },
      {
        word: 'names her quiz',
        actions: [{ do: 'type', into: '#quizTitle', text: 'DBMS Unit 3' }],
      },
      {
        word: 'puts her notes',
        actions: [{ do: 'hover', on: '#notes' }],
      },
      {
        word: 'taps Generate',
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
    voice: 'Now you try. Tap Publish.',
    await: { tap: '#publishBtn', nudge: 'The Publish button is at the bottom.' },
  },
  {
    id: 'qm-published',
    chapter: 'See it',
    view: 'published',
    keep: true,
    point: '#quizLink',
    voice: 'Your quiz is live! Now Riya shares this link in the class WhatsApp group.',
    cues: [{ word: 'shares', actions: [{ do: 'click', on: '#copyBtn' }] }],
  },
  {
    id: 'qm-play-try',
    chapter: 'See it',
    view: 'play',
    phone: true,
    voice: 'Her friends open the link on their phone. You try it. Pick an answer.',
    cues: [{ word: 'You try', actions: [{ do: 'click', on: '#startBtn' }] }],
    await: { tap: '[data-option]', nudge: "Tap any answer. You can't lose here!" },
  },
  {
    id: 'qm-leaderboard',
    chapter: 'See it',
    view: 'result',
    phone: true,
    voice: 'Nice! At the end, everyone sees the leaderboard. Who is first?',
    cues: [{ word: 'leaderboard', point: '#leaderboard' }],
  },
  {
    id: 'qm-one-tap',
    chapter: 'See it',
    view: 'create',
    scene: 'partsInApp',
    voice:
      'Remember the four parts? Now see them in QuizMe. Riya taps Generate. That is the front end: the screen she taps. Her notes go to the back end. There, AI writes ten questions. The questions are saved in the database. Her friend opens the link on a phone. It works because the app is deployed: it is on the internet. One tap, four parts. Every app works like this.',
    cues: [
      { word: 'taps Generate' },
      { word: 'Her notes go' },
      { word: 'are saved' },
      { word: 'opens the link' },
      { word: 'One tap' },
    ],
  },
];

const line = (text: string) => ({ say: text, voice: text });
const PLAY = 'play.js';

/** The lesson screen: the coach's controls, the editor and preview with QuizMe's code, getting stuck, and the
 *  coach that knows them. Played like a lesson's tour, on scratch code. */
export const COURSE_INTRO_LESSON_STEPS: IntroLessonStep[] = [
  {
    id: 'qm-controls',
    chapter: 'How this works',
    cover: { view: 'result' },
    wide: true,
    files: INTRO_PLAY_FILES,
    at: { region: 'pause' },
    ...line(
      'You can control me too. Want to try something? Press pause. Press play when you are ready. Missed something? Go back from here. Too fast? Change my speed here. Want to read what I say? Turn on captions here. Have a question? Tap Coach, up here, and ask me.',
    ),
    cues: [
      { word: 'Press pause', at: { region: 'pause' } },
      { word: 'Go back', at: { region: 'back' } },
      { word: 'my speed', at: { region: 'speed' } },
      { word: 'captions', at: { region: 'captions' } },
      { word: 'Tap Coach', at: { region: 'coach' } },
    ],
  },
  {
    id: 'qm-lesson-screen',
    chapter: 'How this works',
    at: { region: 'editor' },
    open: PLAY,
    ...line(
      'Every lesson happens on this screen. On the left, you write code. On the right, you see your app. It changes when you change the code. Your files are here. And this shows which lesson you are in.',
    ),
    cues: [
      { word: 'On the left', at: { region: 'editor' } },
      { word: 'On the right', at: { region: 'browser' } },
      { word: 'Your files', at: { region: 'explorer' } },
      { word: 'which lesson', at: { region: 'lesson' } },
    ],
  },
  {
    id: 'qm-your-turn',
    chapter: 'How this works',
    open: PLAY,
    at: { file: PLAY, line: 'players.slice(0, 3)', part: '3' },
    ...line(
      "This is the code of the QuizMe screen you just saw. Riya's class has a request. They want to see the top 5 scores, not only the top 3. This line decides how many names to show. Change 3 to 5. Then look at the Top scores box.",
    ),
    cues: [
      { word: 'This is the code', at: { region: 'editor' } },
      { word: 'top 5 scores', at: { app: '#topScores' } },
      { word: 'This line', at: { file: PLAY, line: 'players.slice(0, 3)', part: '3' } },
    ],
    await: {
      source: { file: PLAY, has: 'players.slice(0, 5)' },
      nudge: line('Change only the number 3. Make it 5.'),
      nudge2: {
        ...line('Like this. Now look at the box.'),
        at: { app: '#topScores' },
        apply: { file: PLAY, from: 'players.slice(0, 3)', to: 'players.slice(0, 5)' },
      },
      success: {
        ...line(
          'Two more names! You changed a real app, and the class got what they asked for. This is how every lesson works. First, I make one small part of the app, in front of you. You can stop me anytime and change things. Then you make the same part again, by yourself.',
        ),
        at: { app: '#topScores' },
      },
    },
  },
  {
    id: 'qm-stuck',
    chapter: 'How this works',
    files: INTRO_RESULT_FILES,
    open: PLAY,
    at: { app: '#score' },
    ...line(
      'When you learn to code, everyone gets stuck. Sometimes there is no error at all. Look. Riya picked the right answer, but her score is still zero. Nothing is red. But the score is wrong.',
    ),
    cues: [
      { word: 'Look.', at: { app: '#answers' } },
      { word: 'still zero', at: { app: '#score' } },
      { word: 'Nothing is red', at: { region: 'console' } },
      { word: 'score is wrong', at: { app: '#score' } },
    ],
  },
  {
    id: 'qm-stuck-check',
    chapter: 'How this works',
    open: PLAY,
    type: { file: PLAY, code: '\nconsole.log(typeof picks[0], typeof quiz[0].answer);\n' },
    at: { region: 'editor' },
    caption: 'string = text. number = a number.',
    ...line('I can read all your code. Let me check. The Console says: string, and number.'),
    cues: [
      { word: 'Let me check', typeHere: true },
      { word: 'Console says', at: { region: 'console' } },
    ],
  },
  {
    id: 'qm-stuck-found',
    chapter: 'How this works',
    open: PLAY,
    at: { file: PLAY, line: 'const picks', part: '"2"' },
    caption: 'string = text. number = a number.',
    ...line(
      'Found it. Her answer is text: "2". The right answer is a number: 2. They look the same to us, but not to JavaScript.',
    ),
    cues: [
      { word: 'Her answer', at: { file: PLAY, line: 'const picks', part: '"2"' } },
      { word: 'right answer is', at: { file: PLAY, line: 'transitive', part: 'answer: 2' } },
    ],
  },
  {
    id: 'qm-stuck-fix',
    chapter: 'How this works',
    open: PLAY,
    at: { region: 'coach' },
    ...line(
      'I will not just give you the answer. First, I give you a hint. Still stuck? I explain it in another way. If you need, we fix it together, step by step.',
    ),
  },
  {
    id: 'qm-stuck-fixed',
    chapter: 'How this works',
    open: PLAY,
    type: { file: PLAY, code: '.map(Number)', before: ';\n\nlet score' },
    ...line('Like this. Now the score is right.'),
    cues: [
      { word: 'Like this', typeHere: true },
      { word: 'score is right', at: { app: '#score' } },
    ],
  },
  {
    id: 'qm-knows-you',
    chapter: 'How this works',
    cover: { scene: 'knowsYou' },
    at: { region: 'browser' },
    ...line(
      'I also remember you. Which lessons you finished. Where you got stuck before, and what helped you. So my help is made for you. When an idea is hard, tap Coach. I explain it in simple words, with an example. Then we go back to the same line. When you finish a lesson, tap Submit for review. I check your code and tell you what to make better.',
    ),
    cues: [
      { word: 'Which lessons' },
      { word: 'stuck before' },
      { word: 'what helped' },
      { word: 'made for you' },
      { word: 'tap Coach', at: { region: 'coach' } },
      { word: 'Submit for review', at: { region: 'submit' } },
    ],
  },
  {
    id: 'qm-start',
    chapter: 'How this works',
    cover: { scene: 'start' },
    wide: true,
    ...line(
      "Step by step, you will learn all four parts. After this course, you can start from an empty folder and make your own app. All of it, by yourself. We start with the front end, with HTML, on the page where Riya makes her quiz. Lesson one is short. Go at your own speed. If you leave, your work is saved. You can come back to the same place. Ready? Let's start.",
    ),
    cues: [
      { word: 'all four parts' },
      { word: 'empty folder' },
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
    what: 'What you see and interact with',
    tools: ['HTML', 'CSS', 'JavaScript'],
  },
  {
    name: 'Back end',
    what: 'Does the work behind the scenes',
    tools: ['Node.js', 'Next.js'],
  },
  { name: 'Database', what: 'Keeps the information', tools: ['SQL', 'Supabase'] },
  {
    name: 'Deployment',
    what: 'Puts the app on the internet for everyone',
    tools: ['GitHub', 'Vercel'],
  },
];
