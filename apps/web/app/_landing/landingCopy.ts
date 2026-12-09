// Every word on the landing page, in one place. The components lay it out; change the words here.

import { QUIZME_SAMPLE } from '@coding-coach/content/constants';
import { COURSE_INTRO_PATH } from '@coding-coach/content/routes';

export const NAV = {
  skip: 'Skip to content',
  howItWorks: 'How it works',
  whyUs: 'Why us',
  roadmap: 'Roadmap',
  pricing: 'Pricing',
  start: 'Start free',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
};

export const HERO = {
  tag: 'For complete beginners',
  /** The page title is made from it (`SITE_TITLE` in app/constants.ts), so it changes with the headline. */
  headline: 'Learn to code with a coach inside your editor',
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
    { id: 'build', title: 'Learn by building', body: 'The coach shows you, then you build it' },
    {
      id: 'coach',
      title: 'A coach that knows you',
      body: 'What you’ve learned, and where you got stuck',
    },
    { id: 'path', title: 'One app, start to live', body: 'From your first tag to a live app' },
  ],
} as const;

/** The whole stack in one row, the roadmap at a glance. `id` picks each part's mark. */
export const STACK = [
  { id: 'html', name: 'HTML', body: 'The page' },
  { id: 'css', name: 'CSS', body: 'The look' },
  { id: 'js', name: 'JavaScript', body: 'The logic' },
  { id: 'react', name: 'React + Next.js', body: 'The app' },
  { id: 'backend', name: 'Node + SQL', body: 'The server' },
  { id: 'deploy', name: 'Deploy', body: 'Online' },
] as const;

/** The roadmap: what they will build, then each stage and checkpoint, as QuizMe grows. `id` picks each
 *  stage's picture. Times are rough, for a beginner going at an easy pace. */
export const ROADMAP = {
  label: "What you'll build",
  heading: 'One real app, from your first tag to a live link',
  sub: 'QuizMe: paste your notes, get a quiz, and your class plays it on their phones.',
  forYou: 'No coding experience needed.',
  steps: [
    {
      kind: 'stage',
      id: 'html',
      name: 'HTML',
      hours: '3 h',
      ableTo: 'Put things on a page',
      learn: ['tags', 'elements', 'input', 'button'],
    },
    {
      kind: 'stage',
      id: 'css',
      name: 'CSS',
      hours: '5 h',
      ableTo: 'Make it look like a real app',
      learn: ['selectors', 'classes', 'box model', 'flexbox'],
    },
    {
      kind: 'stage',
      id: 'js',
      name: 'JavaScript',
      hours: '10 h',
      ableTo: 'Make it react to people',
      learn: ['variables', 'if', 'functions', 'events'],
    },
    { kind: 'checkpoint', name: 'Capstone 1', now: 'Build a feature on your own' },
    {
      kind: 'stage',
      id: 'data',
      name: 'Working with data',
      hours: '10 h',
      ableTo: 'Get questions from a server',
      learn: ['arrays', 'objects', 'map', 'fetch', 'async'],
    },
    { kind: 'checkpoint', name: 'Capstone 2', now: 'Turn notes into a real quiz' },
    {
      kind: 'stage',
      id: 'react',
      name: 'React + Next.js',
      hours: '15 h',
      ableTo: 'Build apps the way companies do',
      learn: ['components', 'props', 'state'],
    },
    { kind: 'checkpoint', name: 'Capstone 3', now: 'Friends play on their phones' },
    {
      kind: 'stage',
      id: 'backend',
      name: 'Backend',
      hours: '12 h',
      ableTo: 'Save scores on your own server',
      learn: ['APIs', 'Node.js', 'SQL', 'Supabase'],
    },
    { kind: 'checkpoint', name: 'Capstone 4', now: 'A real leaderboard for everyone' },
    {
      kind: 'stage',
      id: 'ship',
      name: 'Ship it',
      hours: '4 h',
      ableTo: 'Put it online for real',
      learn: ['Git', 'GitHub', 'Vercel'],
    },
  ],
} as const;

/** The words drawn inside the roadmap's small QuizMe screens. */
export const QUIZME_PICTURES = {
  heading: 'What are you studying?',
  sub: 'Paste notes. Get a quiz.',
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

/** Why this and not a video or a chatbot, as a table a beginner can scan. Each row is something
 *  they have missed in one or the other. */
export const COMPARE = {
  heading: 'Not another video. Not another chatbot.',
  columns: ['Videos', 'AI chat', 'Coding Coach'],
  /** What a screen reader says for a tick and a cross. */
  yes: 'Yes',
  no: 'No',
  rows: [
    { what: 'Explains it step by step', has: [true, true, true] },
    { what: 'Answers your questions', has: [false, true, true] },
    { what: 'Knows what you’ve learned so far', has: [false, false, true] },
    { what: 'Points at the mistake in your code', has: [false, false, true] },
    { what: 'Remembers where you got stuck', has: [false, false, true] },
    { what: 'You build one live app yourself', has: [false, false, true] },
  ],
};

/** Why it is made for the AI era, in a beginner's words. */
export const AI_ERA = {
  label: 'Made for the AI era',
  heading: "You won't memorise syntax",
  sub: 'You’ll understand code well enough to work with AI.',
  points: [
    { title: 'Tell it what to build', body: 'Know how an app fits together.' },
    { title: 'Read what it writes', body: 'Every line, not just copy-paste.' },
    { title: 'Understand why it works', body: 'The reason behind the code, so you can change it.' },
    { title: 'Catch its mistakes', body: 'And know why they are wrong.' },
  ],
};

/** What they leave with. */
export const OUTCOME = {
  heading: 'No certificate. Something better.',
  items: [
    { title: 'A live app', body: 'Your class opens it on any phone.' },
    { title: 'Your code on GitHub', body: 'Every commit, first tag to last fix.' },
    { title: 'A project to show', body: 'You built it, so you can explain it.' },
  ],
};

/** The plain facts: price, time, what you need, who it is for. */
export const FACTS = {
  label: 'The details',
  items: [
    { title: 'About 75 hours', body: '20-minute lessons, your pace.' },
    { title: 'Just a laptop', body: 'Nothing to install.' },
    { title: 'No experience', body: 'You start with your first tag.' },
  ],
};

/** One plan while the course is in beta. No later price is promised here: it is not set yet. */
export const PRICING = {
  label: 'Pricing',
  heading: 'Free while we are in beta',
  sub: 'The first 50 learners get the whole course for free.',
  plan: 'Beta',
  price: '₹0',
  priceNote: 'for the first 50 learners',
  includes: [
    'Every lesson, from HTML to a live app',
    'The coach inside your editor',
    'A review from the coach on every Submit',
    'QuizMe, live on your own link',
  ],
  start: 'Start free',
};

/** Questions a beginner asks before starting. */
export const FAQ = {
  heading: 'Questions',
  items: [
    { q: 'Do I need to know any coding?', a: 'No. Lesson 1 starts with your very first tag.' },
    {
      q: 'I’m not good at maths. Is that a problem?',
      a: 'No. It’s about reading carefully, not maths.',
    },
    {
      q: 'Can I learn on my phone?',
      a: 'No. Lessons need a laptop, so your code and your app fit side by side.',
    },
    { q: 'What if I get stuck?', a: 'Ask the coach. It sees your screen and gives a hint first.' },
    { q: 'Will the coach give me the answer?', a: 'No. It shows you where, and you fix it.' },
    {
      q: 'How long does it take?',
      a: 'About 75 hours. Around 4 months at 5 hours a week.',
    },
    { q: 'Is it really free?', a: 'Yes, for the first 50 learners while we’re in beta.' },
    { q: 'Do I get a certificate?', a: 'No. You get a live app and your code on GitHub.' },
    { q: 'What language is it in?', a: 'Simple English, with every idea also shown on screen.' },
  ],
};

/** The last push to start. */
export const FINAL_CTA = {
  heading: 'Your first tag takes 2 minutes.',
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
