import type { IntroContext, IntroToolResult } from '@coding-coach/ai';
import type { CallIntroTool } from './useIntroController';

/** One thing a learner might say during the intro, and what a good model would do about it, scripted. Each
 *  one calls the real tools in order and returns what the coach says at the end, or null when a tool has
 *  already moved the tour on (there is nothing left to say). Used in development to check every tool on
 *  screen before a real model is involved. */
export interface FakeScenario {
  id: string;
  learner: string;
  play: (call: CallIntroTool, context: IntroContext) => Promise<string | null>;
}

/** What a target says on screen after a tool ran, from the screen every result carries. */
const textOf = (result: IntroToolResult, target: string) =>
  result.shown?.find((s) => s.target === target)?.text ?? '';

export const FAKE_SCENARIOS: FakeScenario[] = [
  {
    id: 'continue',
    learner: "Okay, I understood. Let's continue.",
    play: async (call) => {
      await call('continueTour', {});
      return null;
    },
  },
  {
    id: 'repeat',
    learner: 'Can you say that again?',
    play: async (call, ctx) => {
      await call('goToStep', { stepId: ctx.step.id });
      return null;
    },
  },
  {
    id: 'back',
    learner: 'Go back to the part about the dashboard.',
    play: async (call) => {
      await call('goToStep', { stepId: 'intro-dashboard' });
      return null;
    },
  },
  {
    id: 'faster',
    learner: 'Can you go a bit faster?',
    play: async (call, ctx) => {
      await call('setPlayback', { speed: Math.min(2, ctx.speed + 0.25) });
      await call('continueTour', {});
      return null;
    },
  },
  {
    id: 'mute',
    learner: "Turn the voice off, I'll just read.",
    play: async (call) => {
      await call('setPlayback', { muted: true });
      await call('continueTour', {});
      return null;
    },
  },
  {
    id: 'start-lesson',
    learner: 'I get it. Can we start coding now?',
    play: async (call) => {
      await call('startLesson', {});
      return null;
    },
  },
  {
    id: 'overdue',
    learner: 'What does overdue mean?',
    play: async (call) => {
      const pointed = await call('pointAt', { target: 'overdueCard', style: 'ring' });
      if (pointed.status !== 'ok')
        return "Overdue means the client hasn't paid and the due date has passed.";
      return `Overdue means the client still hasn't paid, and the due date has already passed. So it's late money. Right now that's ${textOf(pointed, 'overdueCard')}, from invoices that are past their due date.`;
    },
  },
  {
    id: 'gst',
    learner: 'What is GST?',
    play: async (call) => {
      await call('resetApp', { view: 'invoice' });
      const read = await call('pointAt', { target: 'invoiceTax', style: 'ring' });
      return `GST is a tax the government adds on services. Here the work costs ${textOf(read, 'invoiceSubtotal')}, and 18% of that, ${textOf(read, 'invoiceTax')}, is added on top as GST. The client pays both.`;
    },
  },
  {
    id: 'live-total',
    learner: 'How did it calculate the total by itself?',
    play: async (call) => {
      await call('resetApp', { view: 'editor' });
      const shown = await call('demonstrate', {
        beats: [
          {
            say: 'Watch the total down here while I fill in one line.',
            actions: [{ do: 'hover', on: 'editorTotal' }],
          },
          { say: 'Ten hours...', actions: [{ do: 'type', into: 'editorHours', text: '10' }] },
          {
            say: 'at fifteen hundred an hour.',
            actions: [{ do: 'type', into: 'editorRate', text: '1500' }],
          },
          {
            say: 'See? It changed while I was typing.',
            actions: [{ do: 'hover', on: 'editorTotal' }],
          },
        ],
      });
      if (shown.status === 'interrupted')
        return 'Go ahead, try typing in the hours or the rate yourself and watch the total.';
      return `Every time a number changes, a few lines of JavaScript multiply hours by rate, add the GST, and write ${textOf(shown, 'editorTotal')} back on the page. Nobody pressed a button. You'll write exactly that code.`;
    },
  },
  {
    id: 'make-invoice',
    learner: 'Show me again how to make an invoice.',
    play: async (call) => {
      await call('resetApp', { view: 'dashboard' });
      const shown = await call('demonstrate', {
        beats: [
          { say: 'I start with New invoice.', actions: [{ do: 'click', on: 'newInvoiceButton' }] },
          {
            say: 'Pick the client.',
            actions: [{ do: 'choose', on: 'editorClient', value: 'Bright Smile Dental' }],
          },
          {
            say: 'Then the work: what I did, the hours, and my rate.',
            actions: [
              { do: 'type', into: 'editorDescription', text: 'Website fixes' },
              { do: 'type', into: 'editorHours', text: '6' },
              { do: 'type', into: 'editorRate', text: '1800' },
            ],
          },
          { say: 'And create it.', actions: [{ do: 'click', on: 'createInvoiceButton' }] },
        ],
      });
      if (shown.status !== 'ok')
        return 'Want to try making one yourself? Press New invoice in the sidebar.';
      return `That's it: ${textOf(shown, 'invoiceTitle')} is ready to send, for ${textOf(shown, 'invoiceTotal')}. Four steps, and the maths was done for me.`;
    },
  },
  {
    id: 'wrong-email',
    learner: 'What happens if I type a wrong email?',
    play: async (call) => {
      await call('resetApp', { view: 'clients' });
      await call('demonstrate', {
        beats: [
          {
            say: "I'll fill in the name for you.",
            actions: [{ do: 'type', into: 'clientName', text: 'Sunrise Clinic' }],
          },
        ],
      });
      const field = await call('handToLearner', {
        target: 'clientEmail',
        say: 'Now you. Click the email box and type something without an @ in it.',
      });
      if (field.status !== 'tapped')
        return 'No rush. Click the email box whenever you like and type anything without an @.';
      const press = await call('handToLearner', {
        target: 'addClientButton',
        say: 'Now press Add client.',
        timeoutMs: 30000,
      });
      if (press.status !== 'tapped')
        return 'When you are ready, press Add client and see what the form says.';
      const error = textOf(press, 'clientError');
      return error
        ? `See? It said "${error}" That check is a few lines of JavaScript, and you'll write it.`
        : 'That one went through, so it was a proper email. Try one without the @ and press Add client again.';
    },
  },
  {
    id: 'cant-find',
    learner: "I can't find the Overdue button.",
    play: async (call) => {
      const pointed = await call('pointAt', { target: 'filterOverdue', style: 'finger' });
      if (pointed.status !== 'ok')
        return "It's on the Invoices page, in the row of buttons on top.";
      return "It's the last one in the row of buttons on top, where my finger is. Tap it.";
    },
  },
  {
    id: 'do-it-for-me',
    learner: 'Just do it for me.',
    play: async (call) => {
      await call('continueTour', {});
      return null;
    },
  },
  {
    id: 'messed-up',
    learner: 'I think I broke something.',
    play: async (call) => {
      await call('resetApp', {});
      return "All back to normal. Don't worry, this is sample data, so nothing you do here can break anything real.";
    },
  },
  {
    id: 'let-me-try',
    learner: 'Can I try it myself?',
    play: async (call) => {
      await call('resetApp', { view: 'invoice' });
      const turn = await call('handToLearner', {
        target: 'markPaidButton',
        say: 'Sure. This invoice is overdue. Say the client just paid you: press Mark as paid.',
      });
      if (turn.status !== 'tapped') return 'Whenever you are ready, press Mark as paid.';
      return `There. It says ${textOf(turn, 'statusPill')} now, and the dashboard totals have changed too. You did that.`;
    },
  },
  {
    id: 'need-coding',
    learner: 'Do I need to know any coding?',
    play: async () =>
      "Not at all. We start from zero: your first lesson is one line of HTML, and I'll type it with you first.",
  },
  {
    id: 'how-long',
    learner: 'How long will this take?',
    play: async () =>
      'Each lesson is short, around ten to fifteen minutes. Go at your own pace: one a day is plenty.',
  },
  {
    id: 'hinglish',
    learner: 'Ye GST kya hota hai?',
    play: async (call) => {
      await call('resetApp', { view: 'invoice' });
      await call('pointAt', { target: 'invoiceTax', style: 'ring' });
      return 'GST ek tax hai jo sarkar services par lagati hai. Yahan kaam ki amount par 18% GST add hota hai, aur client dono pay karta hai.';
    },
  },
  {
    id: 'off-topic',
    learner: 'Can you help me with my maths homework?',
    play: async () =>
      "That's not something I can help with here. I'm your coach for building this app. Shall we carry on with the tour?",
  },
];

/** The scenario for a question, matched on its exact wording. */
export const findFakeScenario = (question: string) => {
  const q = question.trim().toLowerCase();
  return FAKE_SCENARIOS.find((s) => s.learner.toLowerCase() === q || s.id === q);
};
