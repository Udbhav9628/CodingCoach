import type { LessonSource } from './lessons';

// Theory the coach can open from the Nilaya order page. The exercises these
// beats used to lead into are gone: when the lesson ends, the learner is back
// on the project.

export const consoleLogLessons: LessonSource[] = [
  {
    id: 'console-log-2',
    title: 'console.log() shows you what your code is doing.',
    topicId: 'console-log',
    topicTitle: 'Console Log',
    theory: {
      title: 'console.log() shows you what your code is doing.',
      beats: [
        {
          kind: 'cause',
          concept: 'console-log',
          intro: [
            "Hey — I'm your coach.",
            "I'll help you actually learn JavaScript by writing it, not by watching it.",
            "Let's start with something small.",
          ],
          waiting: 'The computer is waiting.',
          button: 'Say Hello',
          effect: 'Hello!',
          payoff: 'You just made the computer do something.',
          reveal: {
            code: 'console.log("Hello")',
            output: 'Hello',
            caption: 'This one instruction made that result.',
          },
        },
        {
          kind: 'quotes-reveal',
          concept: 'console-log',
          word: 'Hello',
          glowCoach:
            'See these quotes around Hello?\n\nThey tell JavaScript: **"these are just words."**\nNothing more. Just that.',
          runCoach: 'Gone.\n\nNow press **Run** — watch what JavaScript does without them.',
          errorCoach:
            "Without quotes, JavaScript **stops treating it as words.**\n\nIt goes looking for something called `Hello` — and can't find it.",
          restoreCoach: 'Quotes back.\n\nWorks.\n\nThat is the whole model: **quotes = words.**',
        },
      ],
    },
  },
  {
    id: 'console-log-3',
    title: 'The computer follows instructions one by one.',
    topicId: 'console-log',
    topicTitle: 'Console Log',
    theory: {
      title: 'The computer follows instructions one by one.',
      beats: [
        {
          kind: 'queue',
          concept: 'sequential',
          coach:
            "The computer doesn't read everything at once. It finishes one instruction... then moves to the next.",
          items: [
            {
              label: 'Say "Frontend Learner"',
              output: 'Frontend Learner',
            },
            {
              label: 'Say "React"',
              output: 'React',
            },
          ],
          payoff: 'One instruction at a time. Always in order.',
        },
      ],
    },
  },
  {
    id: 'console-log-4',
    title: 'JavaScript evaluates expressions before printing.',
    topicId: 'console-log',
    topicTitle: 'Console Log',
    theory: {
      title: 'JavaScript evaluates expressions before printing.',
      beats: [
        {
          kind: 'eval',
          concept: 'expression-eval',
          coach: "JavaScript doesn't print `7 + 5`. It solves it first.",
          expression: '7 + 5',
          result: '12',
          payoff:
            "Before anything is printed, JavaScript changes `7 + 5` into `12`. That's called **evaluating** an **expression** — `console.log()` only ever receives the result.",
        },
        {
          kind: 'predict',
          concept: 'expression-eval',
          prompt: 'What reaches the output?',
          contextCode: 'console.log(7 + 5);',
          focus: '7 + 5',
          focusExplain: 'JavaScript calculates this first, then passes the result to console.log()',
          outputValue: '12',
          options: [
            {
              label: '12',
              correct: true,
              feedback:
                '`console.log()` receives `12`. JavaScript already solved `7 + 5` before anything printed.',
            },
            {
              label: '7 + 5',
              correct: false,
              feedback:
                'That would print if you put quotes around it: `"7 + 5"`. Without quotes, JavaScript calculates first.',
            },
            {
              label: 'console.log',
              correct: false,
              feedback:
                "That's the instruction — not the output. The output is what was inside the parentheses after JavaScript solved it: `12`.",
            },
          ],
        },
        {
          kind: 'predict',
          concept: 'expression-eval',
          prompt: 'What does this print?',
          code: 'console.log("7 + 5")',
          options: [
            {
              label: '12',
              correct: false,
              feedback:
                "Quotes tell JavaScript: don't calculate — print this text exactly. So it prints the characters `7 + 5`, not the result.",
            },
            {
              label: '7 + 5',
              correct: true,
              feedback:
                'Exactly. Quotes stop JavaScript from calculating. It prints the text as-is.',
            },
            {
              label: '"7 + 5"',
              correct: false,
              feedback:
                'Close — the quotes are JavaScript syntax, not part of the output. It prints: `7 + 5`',
            },
          ],
        },
      ],
    },
  },
];
