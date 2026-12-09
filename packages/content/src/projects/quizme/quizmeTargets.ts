import type { IntroTarget, IntroView } from '../../types';

export const INTRO_VIEWS = [
  'home',
  'create',
  'review',
  'published',
  'chat',
  'play',
  'question',
  'result',
] as const satisfies readonly IntroView[];

// Every selector here must exist in `quizmeApp.ts`. After a reset, every screen shows the sample quiz, DBMS
// Unit 3 by Riya; the question screen opens on question 4 with Aman playing, the result on Aman's 7/10.
export const QUIZME_TARGETS = {
  brand: {
    selector: '[data-nav="home"]',
    view: null,
    what: 'The QuizMe logo at the top, which opens the home page',
    tappable: true,
  },
  navSample: {
    selector: '[data-nav="play"]',
    view: null,
    what: 'Top link: Try a sample (opens the sample quiz as a player). Hidden on the player screens',
    tappable: true,
  },
  navMake: {
    selector: '[data-nav="create"]',
    view: null,
    what: 'Top button: Make a quiz. Hidden on the player screens',
    tappable: true,
  },

  hero: {
    selector: '#hero',
    view: 'home',
    what: 'The big headline at the top of the home page',
    tappable: false,
    skipRead: true,
  },
  heroMake: {
    selector: '#heroMake',
    view: 'home',
    what: 'Home page button: Make a quiz',
    tappable: true,
  },
  heroSample: {
    selector: '#heroSample',
    view: 'home',
    what: 'Home page button: Try a sample quiz',
    tappable: true,
  },
  howItWorks: {
    selector: '#howItWorks',
    view: 'home',
    what: 'The three-panel picture on the home page: notes, then a quiz, then a leaderboard',
    tappable: false,
    skipRead: true,
  },
  features: {
    selector: '#features',
    view: 'home',
    what: 'The three feature cards on the home page',
    tappable: false,
    skipRead: true,
  },

  quizTitle: {
    selector: '#quizTitle',
    view: 'create',
    what: 'Make a quiz: the title field',
    tappable: true,
  },
  makerName: {
    selector: '#makerName',
    view: 'create',
    what: "Make a quiz: the maker's name field",
    tappable: true,
  },
  notes: {
    selector: '#notes',
    view: 'create',
    what: 'Make a quiz: the box the notes are pasted into',
    tappable: true,
    skipRead: true,
  },
  count5: {
    selector: '[data-count="5"]',
    view: 'create',
    what: 'Make a quiz: choose 5 questions',
    tappable: true,
  },
  count10: {
    selector: '[data-count="10"]',
    view: 'create',
    what: 'Make a quiz: choose 10 questions',
    tappable: true,
  },
  charCount: {
    selector: '#charCount',
    view: 'create',
    what: 'How many characters of notes, counted as they type',
    tappable: false,
  },
  generateButton: {
    selector: '#generateBtn',
    view: 'create',
    what: 'The Generate button, which writes the questions',
    tappable: true,
  },
  createError: {
    selector: '#createError',
    view: 'create',
    what: 'The Make a quiz form error message',
    tappable: false,
  },

  reviewTitle: {
    selector: '#reviewTitle',
    view: 'review',
    what: "The quiz's title on the review screen",
    tappable: false,
  },
  questionList: {
    selector: '#questionList',
    view: 'review',
    what: 'The list of questions written from the notes',
    tappable: false,
    skipRead: true,
  },
  firstQuestion: {
    selector: '#questionList article:first-child',
    view: 'review',
    what: 'The first question card, with its four options and the right one marked',
    tappable: false,
    skipRead: true,
  },
  editFirst: {
    selector: '[data-edit="0"]',
    view: 'review',
    what: 'The edit (pencil) button on the first question',
    tappable: true,
  },
  deleteFirst: {
    selector: '[data-delete="0"]',
    view: 'review',
    what: 'The delete (bin) button on the first question',
    tappable: true,
  },
  editQuestion: {
    selector: '#editQuestion',
    view: 'review',
    what: "The question's words, while a question is being edited",
    tappable: true,
  },
  saveEdit: {
    selector: '#saveEdit',
    view: 'review',
    what: 'Save, while a question is being edited',
    tappable: true,
  },
  readyCount: {
    selector: '#readyCount',
    view: 'review',
    what: 'How many questions are ready, in the bar at the bottom',
    tappable: false,
  },
  regenerateButton: {
    selector: '#regenerateBtn',
    view: 'review',
    what: 'Regenerate: write all the questions again',
    tappable: true,
  },
  publishButton: {
    selector: '#publishBtn',
    view: 'review',
    what: 'Publish: put the quiz online and get its link',
    tappable: true,
  },

  quizLink: {
    selector: '#quizLink',
    view: 'published',
    what: "The quiz's link, to send to the class",
    tappable: false,
  },
  copyButton: {
    selector: '#copyBtn',
    view: 'published',
    what: 'Copy the link',
    tappable: true,
  },
  whatsappButton: {
    selector: '#whatsappBtn',
    view: 'published',
    what: "Share on WhatsApp (in this sample it opens the class group chat, the way Riya's friends see it)",
    tappable: true,
  },
  takeItButton: {
    selector: '#takeItBtn',
    view: 'published',
    what: 'Take it yourself: play your own quiz',
    tappable: true,
  },

  chatMessage: {
    selector: '#chatMessage',
    view: 'chat',
    what: "Riya's message in the class group chat, with the quiz link",
    tappable: false,
  },
  chatLink: {
    selector: '#chatLink',
    view: 'chat',
    what: 'The quiz link in the group chat, which opens the quiz the way a friend would',
    tappable: true,
  },

  challenger: {
    selector: '#challenger',
    view: 'play',
    what: 'Who made the quiz and challenged them',
    tappable: false,
  },
  playTitle: {
    selector: '#playTitle',
    view: 'play',
    what: "The quiz's name, big, on the player's start screen",
    tappable: false,
  },
  topScores: {
    selector: '#topScores',
    view: 'play',
    what: 'The top three scores so far',
    tappable: false,
    skipRead: true,
  },
  playerName: {
    selector: '#playerName',
    view: 'play',
    what: "The player's name field",
    tappable: true,
  },
  startButton: {
    selector: '#startBtn',
    view: 'play',
    what: 'Start quiz',
    tappable: true,
  },
  playError: {
    selector: '#playError',
    view: 'play',
    what: 'The error under the name field',
    tappable: false,
  },

  progress: {
    selector: '#progress',
    view: 'question',
    what: 'The progress bar: one piece per question',
    tappable: false,
    skipRead: true,
  },
  questionCount: {
    selector: '#qCount',
    view: 'question',
    what: 'Which question this is, out of how many',
    tappable: false,
  },
  questionText: {
    selector: '#questionText',
    view: 'question',
    what: 'The question being answered',
    tappable: false,
  },
  optionA: {
    selector: '[data-option="0"]',
    view: 'question',
    what: 'Answer option A',
    tappable: true,
  },
  optionB: {
    selector: '[data-option="1"]',
    view: 'question',
    what: 'Answer option B',
    tappable: true,
  },
  optionC: {
    selector: '[data-option="2"]',
    view: 'question',
    what: 'Answer option C',
    tappable: true,
  },
  optionD: {
    selector: '[data-option="3"]',
    view: 'question',
    what: 'Answer option D',
    tappable: true,
  },
  nextButton: {
    selector: '#nextBtn',
    view: 'question',
    what: 'Next (on the last question: See my score). It works only once an option is picked',
    tappable: true,
  },
  quitButton: {
    selector: '#quitBtn',
    view: 'question',
    what: 'Quit the quiz (the cross at the top left)',
    tappable: true,
  },

  scoreCard: {
    selector: '#scoreCard',
    view: 'result',
    what: 'The dark score card at the top of the result',
    tappable: false,
    skipRead: true,
  },
  score: {
    selector: '#score',
    view: 'result',
    what: 'The score: right answers out of the number of questions',
    tappable: false,
  },
  rank: {
    selector: '#rank',
    view: 'result',
    what: 'Where they placed, out of everyone who played',
    tappable: false,
  },
  nudge: {
    selector: '#nudge',
    view: 'result',
    what: 'How far behind the next player up they are',
    tappable: false,
  },
  playAgainButton: {
    selector: '#playAgain',
    view: 'result',
    what: 'Play again',
    tappable: true,
  },
  leaderboard: {
    selector: '#leaderboard',
    view: 'result',
    what: 'The leaderboard, with the player highlighted',
    tappable: false,
    skipRead: true,
  },
  answers: {
    selector: '#answers',
    view: 'result',
    what: 'Their answers, each marked right or wrong, with the right answer beside a wrong one',
    tappable: false,
    skipRead: true,
  },
  showAllButton: {
    selector: '#showAll',
    view: 'result',
    what: 'Show all the answers, or fewer',
    tappable: true,
  },
  makeOwnButton: {
    selector: '#makeOwn',
    view: 'result',
    what: 'Make your own quiz',
    tappable: true,
  },
} as const satisfies Record<string, IntroTarget>;

export type IntroTargetId = keyof typeof QUIZME_TARGETS;

export const INTRO_TARGET_IDS = Object.keys(QUIZME_TARGETS) as [IntroTargetId, ...IntroTargetId[]];
