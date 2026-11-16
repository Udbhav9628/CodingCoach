import type { IntroStep } from '../types';

// Spoken like a screen-share tutorial: friendly, plain, and the instructor is doing things in the app while
// they talk. Each step names the screen it starts on (the app is reset to its sample data there), so any
// step can be jumped to. Whatever `actions` leave on screen is dropped at the next step.
const FIRST_LINE = '#lineRows tr:first-child';

export const COURSE_INTRO_STEPS: IntroStep[] = [
  {
    id: 'intro-hello',
    chapter: 'See it',
    view: 'dashboard',
    say: "Hi, welcome! By the end of this course, you'll build an invoicing app like this one, all by yourself.",
    voice:
      "Hi, welcome! Before we write even one line of code, I want to show you something. This is the app you're going to build. By the end of this course, you'll have made it yourself. Yes... you.",
    actions: [{ do: 'hover', on: '#cards' }],
  },
  {
    id: 'intro-dashboard',
    chapter: 'See it',
    view: 'dashboard',
    say: 'This is Ledgerline, an app for freelancers. The dashboard shows the money you will get, the money that is late, and the money already paid.',
    voice:
      "This is Ledgerline. It's an app for freelancers. A freelancer sends a bill to the client, and that bill is called an invoice. Now look at the dashboard. This is the money you are still waiting for... this is the money that is late... and this is the money you already got.",
    actions: [
      { do: 'hover', on: '#outstanding' },
      { do: 'wait', ms: 1600 },
      { do: 'hover', on: '#overdueTotal' },
      { do: 'wait', ms: 1600 },
      { do: 'hover', on: '#paidTotal' },
    ],
  },
  {
    // A new id, not 'intro-invoices': its recorded clip says the coach clicks the filters.
    id: 'intro-invoices-try',
    chapter: 'See it',
    view: 'dashboard',
    point: '[data-filter="overdue"]',
    say: 'Your turn. Tap Overdue to see only the late invoices.',
    voice:
      'All your invoices live on the Invoices page. Let me open it. See these buttons on top? You try this one. Tap Overdue.',
    actions: [{ do: 'click', on: '[data-nav="invoices"]' }],
    await: { tap: '[data-filter="overdue"]' },
  },
  {
    id: 'intro-filters',
    chapter: 'See it',
    view: 'invoices',
    keep: true,
    say: 'Only the late ones now. The table changes every time you pick a filter.',
    voice:
      'There you go, only the late ones. Now Paid... and All again. See? The table changes every time.',
    actions: [
      { do: 'wait', ms: 600 },
      { do: 'click', on: '[data-filter="paid"]' },
      { do: 'wait', ms: 1500 },
      { do: 'click', on: '[data-filter="all"]' },
    ],
  },
  {
    id: 'intro-editor',
    chapter: 'See it',
    view: 'invoices',
    say: 'To make a new invoice, pick a client and add your work. The total changes as you type.',
    voice:
      "Now, let's make a new invoice. I click New invoice, and choose a client. Then I add my work. The description... the hours... and my rate for one hour. Now look at the total. I didn't press anything, the page calculated it by itself. That's JavaScript, and you will write it.",
    actions: [
      { do: 'click', on: '#nav .btn' },
      { do: 'wait', ms: 800 },
      { do: 'choose', on: '#client', value: 'Vedant Capital' },
      { do: 'type', into: `${FIRST_LINE} [data-f="desc"]`, text: 'Strategy workshop' },
      { do: 'type', into: `${FIRST_LINE} [data-f="hours"]`, text: '10' },
      { do: 'type', into: `${FIRST_LINE} [data-f="rate"]`, text: '1500' },
      { do: 'hover', on: '#editorTotal' },
    ],
  },
  {
    id: 'intro-invoice',
    chapter: 'See it',
    view: 'invoices',
    say: 'This is the final invoice, with the work, the GST and the total. Click Mark as paid and the status changes.',
    voice:
      'Back on the list, let me open one invoice. This is what your client sees. The work you did, the GST, which is the tax, and the total amount to pay. And when the client pays you, you just click Mark as paid... and see, the status changes everywhere.',
    actions: [
      { do: 'click', on: '#invoiceRows tr[data-id="INV-1042"]' },
      { do: 'wait', ms: 1800 },
      { do: 'hover', on: '#docTotal' },
      { do: 'wait', ms: 1200 },
      { do: 'click', on: '#markPaid' },
      { do: 'wait', ms: 600 },
      { do: 'hover', on: '#statusPill' },
    ],
  },
  {
    id: 'intro-clients',
    chapter: 'See it',
    view: 'invoice',
    say: 'Now clients. The form checks the details before saving.',
    voice:
      "Now, your clients. Let me add a new one. First the name... then the email, but I will type it wrong, on purpose. See? The form says no. It catches the mistake. Now I type a proper email... and it's saved. And don't worry, this is all sample data. Nothing is real, so you can't break anything.",
    actions: [
      { do: 'click', on: '[data-nav="clients"]' },
      { do: 'wait', ms: 800 },
      { do: 'type', into: '#clientName', text: 'Sunrise Clinic' },
      { do: 'type', into: '#clientEmail', text: 'billing' },
      { do: 'click', on: '#addClient' },
      { do: 'wait', ms: 1800 },
      { do: 'type', into: '#clientEmail', text: 'accounts@sunrise.example' },
      { do: 'click', on: '#addClient' },
    ],
  },
  {
    id: 'intro-html',
    chapter: "What you'll learn",
    view: 'invoice',
    say: 'Step one is HTML. It decides what is on the page, like headings, tables and forms.',
    voice:
      "So, how do we build all this? Step one is HTML. HTML decides what is on the page. This heading... this table... and this status label. All of these come from HTML. And that's where we start, in the first lessons.",
    actions: [
      { do: 'hover', on: '#docTitle' },
      { do: 'wait', ms: 1800 },
      { do: 'hover', on: '#invoiceDoc table' },
      { do: 'wait', ms: 1800 },
      { do: 'hover', on: '#statusPill' },
    ],
  },
  {
    id: 'intro-css',
    chapter: "What you'll learn",
    view: 'dashboard',
    say: 'Step two is CSS. It decides how the page looks: colours, spacing and layout.',
    voice:
      'Step two is CSS. CSS decides how the page looks. This dark sidebar... these cards in a neat row... the colours, and the space between things. All of this is CSS.',
    actions: [
      { do: 'hover', on: '#nav' },
      { do: 'wait', ms: 1800 },
      { do: 'hover', on: '#cards' },
      { do: 'wait', ms: 1800 },
      { do: 'hover', on: '#recent' },
    ],
  },
  {
    id: 'intro-js',
    chapter: "What you'll learn",
    view: 'editor',
    say: 'Step three is JavaScript. It makes the page do things, like totals, filters and form checks.',
    voice:
      "Step three is JavaScript. This is what makes the page actually work. Watch... I change the rate, and the hours, and the total updates by itself. The filters, the form check, everything that moves... that's JavaScript.",
    actions: [
      { do: 'type', into: `${FIRST_LINE} [data-f="rate"]`, text: '1200' },
      { do: 'type', into: `${FIRST_LINE} [data-f="hours"]`, text: '12' },
      { do: 'hover', on: '#editorTotal' },
    ],
  },
  {
    id: 'intro-later',
    chapter: "What you'll learn",
    view: 'invoices',
    point: '#invoiceTable',
    say: 'After this: React, then a real server and database, and finally putting it online.',
    voice:
      "After that, we'll build the same app again using React. Then we'll add a real server and a database, so your invoices are actually saved. And at the end, we'll put it online, so you can share the link with anyone. Don't worry about all this now. We'll go one small step at a time.",
  },
  {
    id: 'intro-how',
    chapter: 'How this works',
    view: 'dashboard',
    say: 'Every lesson has three steps: I show you, you try it, then you build it yourself.',
    voice:
      "Here's how every lesson works. First, I show you. I type the code, and you just watch. Then, you try it yourself. And when you're ready, you build it from zero, on your own, with nothing typed for you.",
  },
  {
    id: 'intro-stuck',
    chapter: 'How this works',
    view: 'dashboard',
    say: 'You can stop me anytime. Stuck or confused? Just ask me.',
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
  'How long will this take?',
  'What will I be able to do at the end?',
];
