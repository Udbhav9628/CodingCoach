// Every word on the landing page, in one place. The components lay it out; change the words here.

import { QUIZME_SAMPLE } from '@coding-coach/content/constants';
import { COURSE_INTRO_PATH } from '@coding-coach/content/routes';

export const NAV = {
  skip: 'Skip to content',
  howItWorks: 'How it works',
  whatYoullBuild: "What you'll build",
};

export const HERO = {
  tag: 'For complete beginners',
  /** In the pieces the hero draws differently: `highlight` is marked. The page title is `start` and
   *  `highlight` (`SITE_TITLE` in app/constants.ts), so it changes with the headline. */
  headline: {
    start: 'Learn to code with a coach',
    highlight: 'inside your editor',
  },
  subline:
    "Made for the AI era. Go from your first HTML tag to a full-stack app, with a coach that shows you what's wrong right in your code, so you fix it yourself.",
  start: 'Start learning',
  noInstall: 'It runs in your browser, so there is nothing to install.',
  /** Finishes the phone's "Open it on your laptop to …". */
  sendLinkGoal: 'start lesson 1',
};

/** The three lines under the hero. `id` picks each one's icon. */
export const FEATURES = {
  label: 'What you get',
  items: [
    { id: 'build', title: 'Learn by building', body: 'Hands-on exercises, not just theory' },
    {
      id: 'coach',
      title: 'Get unstuck with your coach',
      body: 'Help that knows where you get stuck',
    },
    { id: 'path', title: 'A clear learning path', body: 'From your first tag to a live app' },
  ],
} as const;

/** The roadmap: what they will build, then each stage and checkpoint, as QuizMe grows. `id` picks each
 *  stage's picture. Times are rough, for a beginner going at an easy pace. */
export const ROADMAP = {
  label: "What you'll build",
  heading: "You'll build QuizMe, an app your class will really use.",
  sub: 'Paste your notes, AI writes the questions, share one link, and your friends play on their phones. Everyone lands on a leaderboard.',
  forYou: 'No coding experience needed. Made for college students, in plain English.',
  total: 'About 75 hours in all. Around 4 months at 5 hours a week.',
  ableTo: "You'll be able to",
  youBuild: 'You build',
  youLearn: "You'll learn",
  checkpoint: 'Checkpoint',
  steps: [
    {
      kind: 'stage',
      id: 'html',
      name: 'HTML',
      hours: 'about 3 hours',
      ableTo: 'Put things on a web page',
      build: 'The Make a quiz page: its words, boxes and buttons.',
      learn: ['tags', 'elements', 'input', 'button'],
    },
    {
      kind: 'stage',
      id: 'css',
      name: 'CSS',
      hours: 'about 5 hours',
      ableTo: 'Make a page look like a real app',
      build: 'The form, styled exactly like QuizMe.',
      learn: ['selectors', 'classes', 'the box model', 'flexbox'],
    },
    {
      kind: 'stage',
      id: 'js',
      name: 'JavaScript',
      hours: 'about 10 hours',
      ableTo: 'Make a page react to what people do',
      build: 'The form checks itself and counts as you type.',
      learn: ['variables', 'if', 'functions', 'events'],
    },
    {
      kind: 'checkpoint',
      name: 'Capstone 1',
      hours: 'about 4 hours',
      now: 'You can build a feature on your own.',
      build: 'A working Make a quiz form, with nothing typed for you.',
    },
    {
      kind: 'stage',
      id: 'data',
      name: 'Working with data',
      hours: 'about 10 hours',
      ableTo: 'Handle lists and talk to a server',
      build: 'Generate writes the questions, and you can edit them.',
      learn: ['arrays', 'objects', 'map', 'fetch', 'async'],
    },
    {
      kind: 'checkpoint',
      name: 'Capstone 2',
      hours: 'about 4 hours',
      now: 'You can make a page talk to a server.',
      build: 'Paste notes and get a real quiz back.',
    },
    {
      kind: 'stage',
      id: 'react',
      name: 'React + Next.js',
      hours: 'about 15 hours',
      ableTo: 'Build apps the way companies do',
      build: "QuizMe's screens as components: play and results.",
      learn: ['components', 'props', 'state'],
    },
    {
      kind: 'checkpoint',
      name: 'Capstone 3',
      hours: 'about 4 hours',
      now: 'You can build a whole app in React.',
      build: 'Your friends play a quiz on their phones.',
    },
    {
      kind: 'stage',
      id: 'backend',
      name: 'Backend',
      hours: 'about 12 hours',
      ableTo: 'Write your own server and database',
      build: 'The AI call on your server, with quizzes and scores saved.',
      learn: ['APIs', 'Node.js', 'SQL', 'Supabase'],
    },
    {
      kind: 'checkpoint',
      name: 'Capstone 4',
      hours: 'about 4 hours',
      now: 'You can build a full-stack app.',
      build: 'A real leaderboard, saved for everyone.',
    },
    {
      kind: 'stage',
      id: 'ship',
      name: 'Ship it',
      hours: 'about 4 hours',
      ableTo: 'Put your app online for real',
      build: 'One link your class can open anywhere.',
      learn: ['Git', 'GitHub', 'deploying to Vercel'],
    },
  ],
} as const;

/** The words drawn inside the roadmap's small QuizMe screens. */
export const QUIZME_PICTURES = {
  heading: 'What are you studying?',
  sub: "Paste your notes. We'll write the questions.",
  fields: ['Title', 'Your name'],
  generate: 'Generate',
  count: '86 / 120 characters',
  tooShort: 'Add more notes.',
  question: 'Which normal form removes partial dependencies?',
  options: ['1NF', '2NF', '3NF', 'BCNF'],
  correct: 1,
  score: '8 / 10',
  scoreLine: `Nice one, ${QUIZME_SAMPLE.player}.`,
  leaderboard: [
    { name: QUIZME_SAMPLE.player, score: '9 / 10' },
    { name: QUIZME_SAMPLE.maker, score: '8 / 10' },
    { name: 'Sara', score: '8 / 10' },
    { name: 'Kabir', score: '7 / 10' },
  ],
  leaderboardLabel: 'Leaderboard',
  leaderboardTitle: `${QUIZME_SAMPLE.title} · 24 played`,
  quizTitle: QUIZME_SAMPLE.title,
  questionOf: 'Question 1 of 10',
  edit: 'Edit',
  playing: { at: '3 of 10', timer: '0:12' },
  link: 'quizme.app/q/dbms-unit-3',
  share: 'Copy link',
};

/** Why this and not a video or a chatbot, in things a beginner has already felt. */
export const COMPARE = {
  heading: "You've tried YouTube and ChatGPT. Here's what's different.",
  rows: [
    {
      felt: 'I followed the whole video, then couldn’t build it alone.',
      from: 'YouTube',
      here: 'The coach shows you once, in your own editor. Then you build it yourself, every lesson.',
    },
    {
      felt: 'ChatGPT gave me code that works, and I don’t know why.',
      from: 'ChatGPT',
      here: 'The coach never writes your code. It points at what’s wrong, and you fix it.',
    },
    {
      felt: 'My code broke, and nobody could see my screen.',
      from: 'Both',
      here: 'The coach sees your code and your page, and remembers where you got stuck before.',
    },
    {
      felt: 'I learn bits and pieces, and never finish anything.',
      from: 'Both',
      here: 'One real app, built piece by piece, from your first tag to a live link.',
    },
  ],
  hereLabel: 'Here',
};

/** Why it is made for the AI era, in a beginner's words. */
export const AI_ERA = {
  label: 'Made for the AI era',
  heading: "You won't memorise syntax.",
  body: 'AI can write code fast. It can’t decide what to build, and it can’t tell when its code is wrong. So you won’t learn every tag by heart. You’ll learn how an app fits together, from the page to the server, and read code well enough to guide an AI and catch its mistakes.',
  points: [
    'Tell an AI exactly what to build',
    'Read every line it writes',
    'Spot when it’s wrong, and why',
  ],
};

/** What they leave with. */
export const OUTCOME = {
  heading: 'No certificate. Something better.',
  sub: 'At the end you have proof anyone can open, not a PDF.',
  have: {
    label: "You'll have",
    items: [
      {
        title: 'A live app',
        body: 'QuizMe on its own link, that your class can open on any phone.',
      },
      { title: 'Your code on GitHub', body: 'Every commit, from the first tag to the last fix.' },
      {
        title: 'A project you can explain',
        body: 'You built every piece, so you can walk an interviewer through all of it.',
      },
    ],
  },
  can: {
    label: "You'll be able to",
    items: [
      'Build a full-stack app from an empty folder',
      'Read and fix code that AI writes',
      'Put an app online and share it',
    ],
  },
};

/** The plain facts: price, time, what you need, who it is for. */
export const FACTS = {
  label: 'The details',
  free: {
    tag: 'Beta',
    title: 'Free for the first 50 learners',
    body: 'We’ve just launched and we’re in beta. The first 50 people to join learn for free.',
  },
  items: [
    { title: 'About 75 hours', body: 'Lessons take about 20 minutes. Go at your own pace.' },
    { title: 'A laptop and a browser', body: 'Nothing to install. It all runs in your browser.' },
    { title: 'No experience needed', body: 'You start with your very first tag.' },
  ],
};

/** Questions a beginner asks before starting. */
export const FAQ = {
  heading: 'Questions',
  items: [
    {
      q: 'Do I need to know any coding?',
      a: 'No. Lesson 1 starts with your very first tag, and every new word is explained when it first comes up.',
    },
    {
      q: 'I’m not good at maths. Can I still do this?',
      a: 'Yes. Building web apps is mostly about reading carefully and thinking step by step. The maths you need is counting and comparing.',
    },
    {
      q: 'Can I learn on my phone?',
      a: 'You can read about the course on a phone, but the lessons need a laptop: your code and your app sit side by side, and a phone has no room for both.',
    },
    {
      q: 'What if I get stuck?',
      a: 'Ask the coach. It sees your code and your page, and helps a step at a time: first a hint, then more if you need it.',
    },
    {
      q: 'Will the coach just give me the answer?',
      a: 'No. It points at what’s wrong and explains why, so you fix it yourself. That’s how it sticks.',
    },
    {
      q: 'How long does it take?',
      a: 'About 75 hours in all. Lessons take about 20 minutes, so at 5 hours a week you finish in around 4 months.',
    },
    {
      q: 'Is it really free?',
      a: 'Yes, for the first 50 learners while we’re in beta. No card needed.',
    },
    {
      q: 'Do I get a certificate?',
      a: 'No. You get something more useful: a live app with its own link, and all your code on GitHub to show.',
    },
    {
      q: 'What language is it in?',
      a: 'Simple English: short sentences, one name for each thing, and every idea also shown on screen.',
    },
  ],
};

/** The last push to start. */
export const FINAL_CTA = {
  heading: 'Your first tag takes 2 minutes.',
  sub: 'Open lesson 1, watch the coach build a page, then write your own.',
};

/** The bottom of the page. Placeholder links for now. */
export const FOOTER = {
  tagline: 'Learn to code with a coach inside your editor.',
  groups: [
    {
      label: 'Course',
      links: [
        { text: 'How it works', href: COURSE_INTRO_PATH },
        { text: "What you'll build", href: '#roadmap' },
        { text: 'Questions', href: '#faq' },
      ],
    },
    {
      label: 'Contact',
      links: [
        { text: 'hello@codingcoach.dev', href: 'mailto:hello@codingcoach.dev' },
        { text: 'Instagram', href: 'https://instagram.com/codingcoach.dev' },
        { text: 'X', href: 'https://x.com/codingcoachdev' },
      ],
    },
    {
      label: 'Legal',
      links: [
        { text: 'Privacy', href: '/privacy' },
        { text: 'Terms', href: '/terms' },
      ],
    },
  ],
  copyright: '© 2026 Coding Coach',
};

/** The hero's picture: a Make a quiz page whose character count never moves, because the script
 *  looks for a notes box by a name the box doesn't have. The coach walks the learner through it in
 *  three steps; the learner fixes it and submits again. The code and the page are made from these. */
export const COACH_MOMENT = {
  file: 'index.html',
  page: {
    heading: 'Make a quiz',
    sub: 'Paste notes, get a quiz.',
    title: 'Title',
    titlePlaceholder: QUIZME_SAMPLE.title,
    name: 'Your name',
    namePlaceholder: QUIZME_SAMPLE.maker,
    notes: 'Notes',
    button: 'Generate',
    /** The count before the fix, and once the fixed page counts the pasted notes. */
    countBefore: '0 characters',
    countAfter: '214 characters',
    tooShort: 'Add at least 120 characters of notes.',
  },
  /** The coach's three steps, each in a note where it points: the page, the script, the box. */
  steps: {
    page: { before: 'This count never moves.', code: '', after: '' },
    script: { before: 'This looks for a box called', code: "'notes'", after: '…' },
    box: { before: '…but your box is called', code: '"note"', after: '.' },
  },
  coach: 'Coach',
  /** Finishes "1 of 3" on each note. */
  of: 'of',
  submit: 'Submit',
  /** What the title bar says is happening, beside Submit. */
  status: {
    reading: 'Coach is reading your code…',
    found: 'Coach found an issue',
    yourTurn: 'Your turn',
    checking: 'Checking…',
    pass: 'Looks good',
  },
  /** What the picture opens, for a screen reader. */
  watch: 'Watch how it works',
} as const;
