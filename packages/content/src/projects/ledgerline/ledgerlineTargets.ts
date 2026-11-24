import type { IntroTarget, IntroView } from '../../types';

export const INTRO_VIEWS = [
  'dashboard',
  'invoices',
  'editor',
  'invoice',
  'clients',
] as const satisfies readonly IntroView[];

const FIRST_LINE = '#lineRows tr:first-child';

// Every selector here must exist in `ledgerlineApp.ts`. On the invoice screen, the open invoice after a reset
// is INV-1042 (Sharma Logistics, overdue).
export const LEDGERLINE_TARGETS = {
  navDashboard: {
    selector: '[data-nav="dashboard"]',
    view: null,
    what: 'Sidebar link to the Dashboard',
    tappable: true,
  },
  navInvoices: {
    selector: '[data-nav="invoices"]',
    view: null,
    what: 'Sidebar link to the Invoices list',
    tappable: true,
  },
  navClients: {
    selector: '[data-nav="clients"]',
    view: null,
    what: 'Sidebar link to Clients',
    tappable: true,
  },
  newInvoiceButton: {
    selector: '#nav .btn',
    view: null,
    what: 'The New invoice button in the sidebar',
    tappable: true,
  },
  sidebar: {
    selector: '#nav',
    view: null,
    what: 'The dark sidebar (an example of CSS)',
    tappable: false,
    skipRead: true,
  },

  statCards: {
    selector: '#cards',
    view: 'dashboard',
    what: 'The row of four summary cards',
    tappable: false,
    skipRead: true,
  },
  outstandingCard: {
    selector: '#outstanding',
    view: 'dashboard',
    what: 'Outstanding: everything not paid yet, overdue included',
    tappable: false,
  },
  overdueCard: {
    selector: '#overdueTotal',
    view: 'dashboard',
    what: 'Overdue: unpaid money past its due date',
    tappable: false,
  },
  paidCard: {
    selector: '#paidTotal',
    view: 'dashboard',
    what: 'Paid: money already received',
    tappable: false,
  },
  invoiceCountCard: {
    selector: '#invoiceCount',
    view: 'dashboard',
    what: 'How many invoices exist',
    tappable: false,
  },
  recentTable: {
    selector: '#recent',
    view: 'dashboard',
    what: 'Recent invoices table on the dashboard',
    tappable: false,
    skipRead: true,
  },

  filterAll: {
    selector: '[data-filter="all"]',
    view: 'invoices',
    what: 'Filter: show all invoices',
    tappable: true,
  },
  filterSent: {
    selector: '[data-filter="sent"]',
    view: 'invoices',
    what: 'Filter: only sent (waiting for payment)',
    tappable: true,
  },
  filterPaid: {
    selector: '[data-filter="paid"]',
    view: 'invoices',
    what: 'Filter: only paid',
    tappable: true,
  },
  filterOverdue: {
    selector: '[data-filter="overdue"]',
    view: 'invoices',
    what: 'Filter: only overdue (late)',
    tappable: true,
  },
  invoiceTable: {
    selector: '#invoiceTable',
    view: 'invoices',
    what: 'The table of all invoices',
    tappable: false,
    skipRead: true,
  },
  overdueInvoiceRow: {
    selector: '#invoiceRows tr[data-id="INV-1042"]',
    view: 'invoices',
    what: 'Row for INV-1042, Sharma Logistics, overdue',
    tappable: true,
  },

  editorClient: {
    selector: '#client',
    view: 'editor',
    what: 'New invoice: choose the client',
    tappable: true,
  },
  editorDescription: {
    selector: `${FIRST_LINE} [data-f="desc"]`,
    view: 'editor',
    what: 'New invoice, first line: description of the work',
    tappable: true,
  },
  editorHours: {
    selector: `${FIRST_LINE} [data-f="hours"]`,
    view: 'editor',
    what: 'New invoice, first line: hours',
    tappable: true,
  },
  editorRate: {
    selector: `${FIRST_LINE} [data-f="rate"]`,
    view: 'editor',
    what: 'New invoice, first line: rate for one hour',
    tappable: true,
  },
  addLineButton: {
    selector: '#addLine',
    view: 'editor',
    what: 'Add another line of work',
    tappable: true,
  },
  taxSelect: {
    selector: '#taxSelect',
    view: 'editor',
    what: 'GST rate (none, 5%, 18%)',
    tappable: true,
  },
  editorSubtotal: {
    selector: '#editorSubtotal',
    view: 'editor',
    what: 'New invoice subtotal, before tax',
    tappable: false,
  },
  editorTax: {
    selector: '#editorTax',
    view: 'editor',
    what: 'New invoice GST amount',
    tappable: false,
  },
  editorTotal: {
    selector: '#editorTotal',
    view: 'editor',
    what: 'New invoice total due, calculated as you type',
    tappable: false,
  },
  createInvoiceButton: {
    selector: '#createBtn',
    view: 'editor',
    what: 'Create invoice button',
    tappable: true,
  },
  editorError: {
    selector: '#editorError',
    view: 'editor',
    what: 'The New invoice form error message',
    tappable: false,
  },

  invoiceTitle: {
    selector: '#docTitle',
    view: 'invoice',
    what: 'The open invoice heading',
    tappable: false,
  },
  invoiceClient: {
    selector: '#docClient',
    view: 'invoice',
    what: 'Who the open invoice is billed to, and when it is due',
    tappable: false,
  },
  invoiceLines: {
    selector: '#invoiceDoc table',
    view: 'invoice',
    what: 'The work lines on the open invoice',
    tappable: false,
    skipRead: true,
  },
  invoiceSubtotal: {
    selector: '#docSubtotal',
    view: 'invoice',
    what: 'Open invoice subtotal, before tax',
    tappable: false,
  },
  invoiceTax: {
    selector: '#docTax',
    view: 'invoice',
    what: 'Open invoice GST (the tax)',
    tappable: false,
  },
  invoiceTotal: {
    selector: '#docTotal',
    view: 'invoice',
    what: 'Open invoice total due',
    tappable: false,
  },
  statusPill: {
    selector: '#statusPill',
    view: 'invoice',
    what: 'Open invoice status label (Sent, Paid, Overdue)',
    tappable: false,
  },
  markPaidButton: {
    selector: '#markPaid',
    view: 'invoice',
    what: 'Mark as paid button',
    tappable: true,
  },

  clientList: {
    selector: '#clientList',
    view: 'clients',
    what: 'The list of clients',
    tappable: false,
    skipRead: true,
  },
  clientName: {
    selector: '#clientName',
    view: 'clients',
    what: 'Add client form: name',
    tappable: true,
  },
  clientEmail: {
    selector: '#clientEmail',
    view: 'clients',
    what: 'Add client form: email',
    tappable: true,
  },
  addClientButton: {
    selector: '#addClient',
    view: 'clients',
    what: 'Add client button',
    tappable: true,
  },
  clientError: {
    selector: '#clientError',
    view: 'clients',
    what: 'The Add client form error message',
    tappable: false,
  },
} as const satisfies Record<string, IntroTarget>;

export type IntroTargetId = keyof typeof LEDGERLINE_TARGETS;

export const INTRO_TARGET_IDS = Object.keys(LEDGERLINE_TARGETS) as [
  IntroTargetId,
  ...IntroTargetId[],
];
