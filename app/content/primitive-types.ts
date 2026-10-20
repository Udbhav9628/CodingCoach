import type { LessonSource } from './lessons';

// Theory the coach can open from the Nilaya order page. The exercises these
// beats used to lead into are gone: when the lesson ends, the learner is back
// on the project.

export const primitiveTypesLessons: LessonSource[] = [
  {
    id: 'primitive-types-1',
    title: 'Every value has a kind',
    topicId: 'primitive-types',
    topicTitle: 'Different kinds of values',
    theory: {
      title: 'Every value has a kind',
      beats: [
        {
          kind: 'value-tap',
          concept: 'value-kinds-string-number',
          intro: 'Your phone stores different kinds of information. Tap each one.',
          card: {
            icon: '📱',
            title: 'My Phone',
          },
          fields: [
            {
              label: 'Device Name',
              value: 'Pixel 8',
              reading: '**Just words.**',
              detail: 'Names, messages, labels — text is everywhere.',
              tag: 'String',
              tone: 'sky',
            },
            {
              label: 'Battery',
              value: '73',
              reading: '**A number.**',
              detail: 'Counting things — battery, storage, signal bars.',
              tag: 'Number',
              tone: 'amber',
            },
          ],
          codeReveal: 'const model = "Pixel 8";\nconst battery = 73;',
          finale:
            "Words and counts — you've been using both since your first `console.log`. There's a third kind, and it plays by different rules.",
          cta: 'See the third kind',
        },
        {
          kind: 'cause',
          concept: 'boolean-syntax',
          waiting:
            'Every phone has switches like this — Wi-Fi, Airplane Mode. Only ever two states.',
          button: 'Turn Wi-Fi On',
          effect: '📶 Wi-Fi: On',
          payoff: 'On, or off. Never "kind of on."',
          reveal: {
            code: 'let isWifiOn = true;',
            output: 'true',
            caption: 'This is called a **Boolean** — no quotes, just the bare word `true`.',
          },
        },
        {
          kind: 'predict',
          concept: 'boolean-definition',
          prompt:
            'Dark Mode is switched off right now. Same idea — what does JavaScript store for that?',
          showOutput: false,
          options: [
            {
              label: '"Off"',
              feedback:
                'Close — but quotes make this text again. A Boolean is never wrapped in quotes.',
            },
            {
              label: '0',
              feedback:
                "That's a number, and numbers invite \"how many?\" A switch isn't a count — it's one of exactly two states.",
            },
            {
              label: 'false',
              correct: true,
              feedback:
                'Exactly. Same rule as Wi-Fi: a **Boolean** is only ever `true` or `false` — the bare word, never in quotes.',
            },
            {
              label: '"false"',
              feedback:
                'So close — but those quotes turn it back into text. A Boolean is the bare word `false`, nothing wrapped around it.',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'primitive-types-2',
    title: 'Different kinds behave differently',
    topicId: 'primitive-types',
    topicTitle: 'Different kinds of values',
    theory: {
      title: 'Different kinds behave differently',
      beats: [
        {
          kind: 'collide',
          concept: 'type-behavior',
          coach:
            'You know values come in different kinds. Now — why does JavaScript **care**? Two expressions. What do you think each one produces?',
          cases: [
            {
              left: '5',
              op: '+',
              right: '3',
              result: '8',
              tone: 'amber',
            },
            {
              left: '"5"',
              op: '+',
              right: '"3"',
              result: '"53"',
              tone: 'sky',
              reaction: "Wait… why didn't we get **8**?",
            },
          ],
          payoff: "Same `+`. Very different results. Let's look inside.",
        },
        {
          kind: 'machine',
          concept: 'type-behavior',
          coach: 'Watch where each pair goes.',
          actionLabel: 'Run both',
          lanes: [
            {
              left: '5',
              op: '+',
              right: '3',
              machine: {
                icon: '🔢',
                label: 'Math',
              },
              result: '8',
              tone: 'amber',
            },
            {
              left: '"5"',
              op: '+',
              right: '"3"',
              machine: {
                icon: '📝',
                label: 'Join text',
              },
              result: '"53"',
              tone: 'sky',
            },
          ],
          payoff: 'Same symbol. Different kinds of values. **Different behavior.**',
        },
        {
          kind: 'mismatch',
          concept: 'plus-quantity-risk',
          coach:
            'A customer adds one more item to their cart — quantity goes up by one. Watch what happens if quantity was typed as text instead of a number.',
          card: {
            icon: '🛒',
            title: 'Cart Quantity',
          },
          wrong: {
            label: 'Written as text',
            left: '"2"',
            right: '1',
            result: '"21"',
            caption:
              'Text glued to a number is still text. The cart now thinks there are 21 of these.',
          },
          right: {
            label: 'Written as a number',
            left: '2',
            right: '1',
            result: '3',
            caption: 'Numbers add. Exactly what the cart needs.',
          },
          payoff: 'One quote mark is the difference between 3 items and 21.',
        },
      ],
    },
  },
];
