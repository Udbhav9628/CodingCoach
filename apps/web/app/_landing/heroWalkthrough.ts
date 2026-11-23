import { LEDGERLINE_APP_FILES, type IntroAction, type IntroView } from '@coding-coach/content';

// The landing page's walkthrough of the finished Ledgerline app. The coach drives the real app in
// its frame while the code pane shows the line of the app's own source that does what is on
// screen, so a visitor sees code and result as one thing. Each step resets the app to its sample
// data on `view`, so any step can be jumped to.

export type FileName = (typeof LEDGERLINE_APP_FILES)[number]['name'];

export const FILE_LINES = Object.fromEntries(
  LEDGERLINE_APP_FILES.map((f) => [f.name, f.content.split('\n')]),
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
    id: 'dashboard',
    label: 'Dashboard',
    say: "This is Ledgerline, the invoicing app you'll build. The dashboard adds up what clients owe you, what's late, and what's been paid.",
    view: 'dashboard',
    actions: [
      { do: 'hover', on: '#outstanding' },
      { do: 'wait', ms: 1200 },
      { do: 'hover', on: '#overdueTotal' },
      { do: 'wait', ms: 1200 },
      { do: 'hover', on: '#paidTotal' },
    ],
    code: { file: 'index.html', match: 'id="cards"' },
  },
  {
    id: 'filters',
    label: 'Filters',
    say: 'Each filter is one line of JavaScript: keep the invoices whose status matches the button you pressed.',
    view: 'dashboard',
    actions: [
      { do: 'click', on: '[data-nav="invoices"]' },
      { do: 'wait', ms: 900 },
      { do: 'click', on: '[data-filter="overdue"]' },
      { do: 'wait', ms: 1200 },
      { do: 'click', on: '[data-filter="paid"]' },
      { do: 'wait', ms: 1200 },
      { do: 'click', on: '[data-filter="all"]' },
    ],
    code: { file: 'script.js', match: 'i.status === filter' },
  },
  {
    id: 'new-invoice',
    label: 'New invoice',
    say: "A new invoice. As the hours and the rate go in, the total works itself out. You'll write the code that does that.",
    view: 'invoices',
    actions: [
      { do: 'click', on: '#nav .btn' },
      { do: 'wait', ms: 600 },
      { do: 'choose', on: '#client', value: 'Vedant Capital' },
      { do: 'type', into: '#lineRows tr:first-child [data-f="desc"]', text: 'Brand guidelines' },
      { do: 'type', into: '#lineRows tr:first-child [data-f="hours"]', text: '12' },
      { do: 'type', into: '#lineRows tr:first-child [data-f="rate"]', text: '1500' },
      { do: 'hover', on: '#editorTotal' },
    ],
    code: { file: 'script.js', match: 'const total = (inv)' },
  },
  {
    id: 'mark-paid',
    label: 'Mark as paid',
    say: 'Sharma Logistics has paid. One click on Mark as paid, and the status changes.',
    view: 'invoices',
    actions: [
      { do: 'click', on: '#invoiceRows tr[data-id="INV-1042"]' },
      { do: 'wait', ms: 1200 },
      { do: 'hover', on: '#docTotal' },
      { do: 'wait', ms: 800 },
      { do: 'click', on: '#markPaid' },
      { do: 'hover', on: '#statusPill' },
    ],
    code: { file: 'script.js', match: '$("markPaid").addEventListener' },
  },
  {
    id: 'clients',
    label: 'Clients',
    say: 'The client form checks the email before it saves anything. You start with one HTML tag, and you end up building all of this.',
    view: 'dashboard',
    actions: [
      { do: 'click', on: '[data-nav="clients"]' },
      { do: 'wait', ms: 600 },
      { do: 'type', into: '#clientName', text: 'Sunrise Clinic' },
      { do: 'type', into: '#clientEmail', text: 'billing' },
      { do: 'click', on: '#addClient' },
      { do: 'wait', ms: 1400 },
      { do: 'type', into: '#clientEmail', text: 'accounts@sunrise.example' },
      { do: 'click', on: '#addClient' },
      { do: 'hover', on: '#clientList' },
    ],
    code: { file: 'script.js', match: 'Enter a valid email' },
  },
];

export const HERO_WALKTHROUGH: HeroWalkthroughStep[] = AUTHORED.map(({ code, ...step }) => ({
  ...step,
  code: { file: code.file, line: FILE_LINES[code.file].findIndex((l) => l.includes(code.match)) },
}));

/** The coach's lines by id, for scripts/tour-voice.mjs to record as hero-<id>.mp3. */
export const HERO_CAPTIONS = Object.fromEntries(HERO_WALKTHROUGH.map((s) => [s.id, s.say]));
