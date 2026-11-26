import type { IntroStep } from '../../types';

// Spoken like a screen-share tutorial: friendly, plain, and the instructor is doing things in the app while
// they talk. Each step names the screen it starts on (the app is reset to its sample data there), so any
// step can be jumped to. Whatever `actions` leave on screen is dropped at the next step.

export const COURSE_INTRO_STEPS: IntroStep[] = [
  {
    id: 'qm-hello',
    chapter: 'See it',
    view: 'home',
    voice:
      "Hi, welcome! Before we write even one line of code, I want to show you something. This is the app you're going to build. By the end of this course, you'll have made it yourself. Yes... you.",
    actions: [{ do: 'hover', on: '#hero' }],
  },
  {
    id: 'qm-what',
    chapter: 'See it',
    view: 'home',
    voice:
      'This is QuizMe. You paste your notes... it turns them into a quiz... and you send one link to your class group. Your friends play it on their phones, and everyone lands on a leaderboard. Exam on Monday? Make it a game.',
    actions: [
      { do: 'hover', on: '#howItWorks .how__col:nth-child(1)' },
      { do: 'wait', ms: 1400 },
      { do: 'hover', on: '#howItWorks .how__col:nth-child(2)' },
      { do: 'wait', ms: 1400 },
      { do: 'hover', on: '#howItWorks .how__col:nth-child(3)' },
    ],
  },
  {
    id: 'qm-create',
    chapter: 'See it',
    view: 'home',
    voice:
      "Let's make a quiz. I click Make a quiz. A title... my name... and my notes, from DBMS Unit 3. See this little counter? It counts the letters as I type. I pick ten questions, and press Generate.",
    actions: [
      { do: 'click', on: '#heroMake' },
      { do: 'wait', ms: 700 },
      { do: 'type', into: '#quizTitle', text: 'DBMS Unit 3' },
      { do: 'hover', on: '#makerName' },
      { do: 'wait', ms: 600 },
      { do: 'hover', on: '#notes' },
      { do: 'wait', ms: 1200 },
      { do: 'hover', on: '#charCount' },
      { do: 'wait', ms: 1000 },
      { do: 'click', on: '[data-count="10"]' },
      { do: 'click', on: '#generateBtn' },
      { do: 'wait', ms: 1500 },
    ],
  },
  {
    id: 'qm-review',
    chapter: 'See it',
    view: 'review',
    voice:
      "And here are the questions, written from the notes. Each one has four options, and the right one is marked in green. Don't like one? Edit it... or delete it. See? Nine questions now. When it looks good, I press Publish.",
    actions: [
      { do: 'hover', on: '#questionList article:first-child' },
      { do: 'wait', ms: 1600 },
      { do: 'hover', on: '[data-edit="9"]' },
      { do: 'wait', ms: 800 },
      { do: 'click', on: '[data-delete="9"]' },
      { do: 'hover', on: '#readyCount' },
      { do: 'wait', ms: 900 },
      { do: 'click', on: '#publishBtn' },
    ],
  },
  {
    id: 'qm-share',
    chapter: 'See it',
    view: 'published',
    point: '#quizLink',
    voice:
      "It's live! This is the link. Copy it, drop it in the class WhatsApp group, and that's it. Nobody needs to sign up.",
    actions: [
      { do: 'wait', ms: 1600 },
      { do: 'click', on: '#copyBtn' },
    ],
  },
  {
    id: 'qm-play-try',
    chapter: 'See it',
    view: 'play',
    point: '#startBtn',
    voice:
      'Now, this is what your friend sees when they open the link. Riya challenged them, and here are the top scores so far. The name is already in. You try this one. Tap Start quiz.',
    actions: [
      { do: 'hover', on: '#challenger' },
      { do: 'wait', ms: 1200 },
      { do: 'hover', on: '#topScores' },
    ],
    await: { tap: '#startBtn' },
  },
  {
    id: 'qm-answer',
    chapter: 'See it',
    view: 'play',
    keep: true,
    voice:
      'There you go, question one. Pick an answer... and Next. See the bar at the top? It fills up as you go. And the answers are only shown at the end.',
    actions: [
      { do: 'wait', ms: 600 },
      { do: 'click', on: '[data-option="1"]' },
      { do: 'wait', ms: 600 },
      { do: 'click', on: '#nextBtn' },
      { do: 'wait', ms: 600 },
      { do: 'hover', on: '#progress' },
    ],
  },
  {
    id: 'qm-result',
    chapter: 'See it',
    view: 'result',
    voice:
      "And at the end... the score. Seven out of ten, fourth of twenty four. Just one behind Sana! Here's the leaderboard... and every answer, right or wrong, with the right one beside it. Someone is going to want a rematch.",
    actions: [
      { do: 'hover', on: '#score' },
      { do: 'wait', ms: 1200 },
      { do: 'hover', on: '#nudge' },
      { do: 'wait', ms: 1200 },
      { do: 'hover', on: '#leaderboard' },
      { do: 'wait', ms: 1400 },
      { do: 'hover', on: '#answers' },
    ],
  },
  {
    id: 'qm-html',
    chapter: "What you'll learn",
    view: 'result',
    voice:
      "So, how do we build all this? Step one is HTML. HTML decides what is on the page. This score... these buttons... this list of answers. All of these come from HTML. And that's where we start, in the first lessons.",
    actions: [
      { do: 'hover', on: '#score' },
      { do: 'wait', ms: 1600 },
      { do: 'hover', on: '#playAgain' },
      { do: 'wait', ms: 1600 },
      { do: 'hover', on: '#answers' },
    ],
  },
  {
    id: 'qm-css',
    chapter: "What you'll learn",
    view: 'home',
    voice:
      'Step two is CSS. CSS decides how the page looks. This big heading... these rounded cards in a neat row... the colours, and the space between things. All of this is CSS.',
    actions: [
      { do: 'hover', on: '#hero' },
      { do: 'wait', ms: 1600 },
      { do: 'hover', on: '#howItWorks' },
      { do: 'wait', ms: 1600 },
      { do: 'hover', on: '#features' },
    ],
  },
  {
    id: 'qm-js',
    chapter: "What you'll learn",
    view: 'question',
    voice:
      'Step three is JavaScript. This is what makes the page actually work. Watch... I pick an answer, and it lights up. Next, and the bar moves on by itself. The score, the rank, the form check... everything that moves is JavaScript.',
    actions: [
      { do: 'click', on: '[data-option="0"]' },
      { do: 'wait', ms: 700 },
      { do: 'click', on: '#nextBtn' },
      { do: 'wait', ms: 500 },
      { do: 'hover', on: '#progress' },
    ],
  },
  {
    id: 'qm-later',
    chapter: "What you'll learn",
    view: 'home',
    point: '#howItWorks',
    voice:
      "After that, we'll build the same app again using React. Then we'll add a real server and a database, so quizzes and scores are actually saved, and a real AI that writes the questions. And at the end, we'll put it online, so your class can really play it. Don't worry about all this now. We'll go one small step at a time.",
  },
  {
    id: 'qm-how',
    chapter: 'How this works',
    view: 'home',
    voice:
      "Here's how every lesson works. First, I show you. I type the code, and you just watch. Then, you try it yourself. And when you're ready, you build it from zero, on your own, with nothing typed for you.",
  },
  {
    id: 'qm-stuck',
    chapter: 'How this works',
    view: 'home',
    voice:
      "And you can stop me anytime. Pause, go ahead, or take the mouse and try things yourself. If something is not clear, just ask me. No question is silly here. Okay... ready? Let's write your first line of HTML.",
  },
];

/** What the intro leaves on screen at the end, before lesson 1 starts. */
export const COURSE_INTRO_RECAP = [
  '**I show you**, in the real editor.',
  '**You try it**, with me beside you.',
  '**You build it yourself.**',
];

/** The questions offered as one tap, before the learner has thought of their own. */
export const COURSE_INTRO_QUESTIONS = [
  'Do I need to know any coding?',
  'What will I build in lesson 1?',
  'What will I be able to do at the end?',
];
