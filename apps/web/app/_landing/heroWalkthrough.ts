import { QUIZME_APP_FILES, type IntroAction, type IntroView } from '@coding-coach/content';

// The landing page's walkthrough of the finished QuizMe app. The coach drives the real app in
// its frame while the code pane shows the line of the app's own source that does what is on
// screen, so a visitor sees code and result as one thing. Each step resets the app to its sample
// data on `view`, so any step can be jumped to.

export type FileName = (typeof QUIZME_APP_FILES)[number]['name'];

export const FILE_LINES = Object.fromEntries(
  QUIZME_APP_FILES.map((f) => [f.name, f.content.split('\n')]),
) as Record<FileName, string[]>;

interface AuthoredStep {
  id: string;
  label: string;
  say: string;
  view: IntroView;
  actions: IntroAction[];
  /** The line the step is about, found by its content so the app's file can change around it. */
  code: { file: FileName; match: string };
}

export interface HeroWalkthroughStep extends Omit<AuthoredStep, 'code'> {
  code: { file: FileName; line: number };
}

const AUTHORED: AuthoredStep[] = [
  {
    id: 'home',
    label: 'QuizMe',
    say: "This is QuizMe, the app you'll build. Paste your notes, get a quiz, and send one link to your class group.",
    view: 'home',
    actions: [
      { do: 'hover', on: '#hero' },
      { do: 'wait', ms: 1200 },
      { do: 'hover', on: '#howItWorks' },
    ],
    code: { file: 'index.html', match: 'class="hero__title"' },
  },
  {
    id: 'make',
    label: 'Make a quiz',
    say: 'Give it a title, paste a unit of notes, and press Generate. The form checks everything before it writes a single question.',
    view: 'home',
    actions: [
      { do: 'click', on: '#heroMake' },
      { do: 'wait', ms: 600 },
      { do: 'type', into: '#quizTitle', text: 'DBMS Unit 3' },
      { do: 'hover', on: '#charCount' },
      { do: 'click', on: '#generateBtn' },
      { do: 'wait', ms: 1500 },
      { do: 'hover', on: '#questionList article:first-child' },
    ],
    code: { file: 'script.js', match: 'Give your quiz a title.' },
  },
  {
    id: 'play',
    label: 'Play',
    say: 'Your friends open the link on their phones and answer one question at a time. Next only works once they pick.',
    view: 'question',
    actions: [
      { do: 'click', on: '[data-option="1"]' },
      { do: 'wait', ms: 600 },
      { do: 'click', on: '#nextBtn' },
      { do: 'wait', ms: 600 },
      { do: 'click', on: '[data-option="1"]' },
      { do: 'hover', on: '#progress' },
    ],
    code: { file: 'script.js', match: '$("nextBtn").disabled' },
  },
  {
    id: 'result',
    label: 'Leaderboard',
    say: 'At the end, the score, the rank, and how far you are behind the next player up. You start with one HTML tag, and you end up building all of this.',
    view: 'result',
    actions: [
      { do: 'hover', on: '#score' },
      { do: 'wait', ms: 1000 },
      { do: 'hover', on: '#nudge' },
      { do: 'wait', ms: 1200 },
      { do: 'hover', on: '#leaderboard' },
    ],
    code: { file: 'script.js', match: 'const above = rows.filter' },
  },
];

export const HERO_WALKTHROUGH: HeroWalkthroughStep[] = AUTHORED.map(({ code, ...step }) => ({
  ...step,
  code: { file: code.file, line: FILE_LINES[code.file].findIndex((l) => l.includes(code.match)) },
}));

/** The coach's lines by id, for scripts/tour-voice.mjs to record as hero-<id>.mp3. */
export const HERO_CAPTIONS = Object.fromEntries(HERO_WALKTHROUGH.map((s) => [s.id, s.say]));
