import type { LessonSource } from './lessons';

// Theory the coach can open from the Nilaya order page. The exercises these
// beats used to lead into are gone: when the lesson ends, the learner is back
// on the project.

export const letVsConstLessons: LessonSource[] = [
  {
    id: 'let-vs-const-intro',
    title: 'The player just renamed themselves',
    topicId: 'let-vs-const',
    topicTitle: 'Variables: let & const',
    theory: {
      title: 'The player just renamed themselves',
      beats: [
        {
          kind: 'predict',
          concept: 'repeated-value-problem',
          prompt:
            'This game greets the player — Alex — in three separate lines of code. Alex just renamed themselves to Sam.',
          code: 'console.log("Welcome, Alex!");\nconsole.log("Alex: 0 points");\nconsole.log("See you, Alex!");',
          showOutput: false,
          options: [
            {
              label: 'Change 1 line',
              feedback: "Alex is written out in all three lines — you'll need to catch every one.",
            },
            {
              label: 'Change all 3 lines',
              correct: true,
              feedback:
                "Right. Alex is typed out three times, so it's three separate edits for one name change.",
            },
          ],
        },
      ],
    },
  },
  {
    id: 'let-vs-const-1',
    title: 'Variables store data for later use',
    topicId: 'let-vs-const',
    topicTitle: 'Variables: let & const',
    theory: {
      title: 'Variables store data for later use',
      beats: [
        {
          kind: 'memory-box',
          concept: 'variable-model',
          box: {
            name: 'playerName',
            value: 'Alex',
            changeTo: 'Sam',
          },
          panels: ['Welcome, {{name}}!', '{{name}}: 0 points', 'See you, {{name}}!'],
          coach: {
            label: "You just changed that name line by line. Let's give it **one home**.",
            value: 'Now drop **Alex** inside.',
            predict: 'Change it to **Sam** — what happens to all three?',
            edit: 'Go on — change it **once**.',
            editDone: "**One edit. All three. That's a variable.**",
          },
        },
        {
          kind: 'blueprint',
          concept: 'variable-declaration',
          intro:
            "Here's the code for the box you just built. In JavaScript, a box like this is called a **variable** — and writing this line is called **declaring** one:",
          boxAid: {
            name: 'playerName',
            value: 'Alex',
          },
          steps: [
            {
              code: 'let',
              label: '🔓 The Keyword',
              explanation:
                '`let` creates a box that can be updated later. Use it when the value might change — like a name or score.',
            },
            {
              code: 'let playerName',
              label: '🏷️ The Label',
              explanation:
                "The label on the box. Write `playerName` anywhere and JavaScript opens that box to get what's inside.",
              boxHighlight: 'name',
            },
            {
              code: 'let playerName =',
              label: '📥 Assignment',
              explanation: "`=` means 'put this into the box' — it's storing, not comparing.",
              boxHighlight: 'name',
            },
            {
              code: 'let playerName = "Alex";',
              label: '📦 The Value',
              explanation:
                'The value goes into the box. Quotes make it text — `"Alex"` is the name the game starts with.',
              boxHighlight: 'value',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'why-const-0',
    title: 'Why do we have const if let already exists?',
    topicId: 'let-vs-const',
    topicTitle: 'Variables: let & const',
    theory: {
      title: 'Why do we have const if let already exists?',
      beats: [
        {
          kind: 'arena',
          concept: 'value-changes',
          prompt: 'Defeat enemies and watch. **One** of these boxes moves.',
          actionLabel: 'Defeat enemy',
          taps: 3,
          changing: {
            label: 'Score',
            icon: '⭐',
            start: 0,
            step: 10,
          },
          fixed: {
            label: 'Birth year',
            icon: '🎂',
            value: '2010',
          },
          question: "One changed, one didn't. Which one **changed**?",
          feedback:
            'Right — the **score** climbs, the **birth year** never moves. `let` lets a value move. `const` holds it still.',
        },
        {
          kind: 'lock-pick',
          concept: 'choose-const',
          prompt: 'One of these should be **locked**. Drag the lock onto it.',
          boxes: [
            {
              label: 'score',
              lockable: false,
            },
            {
              label: 'birthYear',
              lockable: true,
            },
          ],
          wrongFeedback:
            'Not that one — the score climbs every attack. Try the box that never moves.',
          success: 'Exactly. `birthYear` never changes, so we lock it.',
        },
        {
          kind: 'lock',
          concept: 'const-reassign-fails',
          prompt: "But what if you'd locked the **wrong** box? Defeat an enemy and watch.",
          code: 'const score = 0;',
          varName: 'score',
          value: '0',
          attemptValue: '10',
          actionLabel: 'Defeat enemy',
          error: 'Cannot assign to const',
          payoff:
            'The score **wanted** to become 10 — but you promised this box would never change.',
          freeLabel: 'let score',
          freeSequence: '0 → 10 → 20 → 30',
        },
        {
          kind: 'edit-lock',
          concept: 'const-keyword',
          prompt: 'Now you lock the birth year. Change the keyword:',
          before: 'let',
          after: 'const',
          codeAfter: ' birthYear = 2010;',
          lockedLabel: 'birth year locked',
          ahaLine: "**Lock the things that shouldn't change.**",
          cta: "Let's build it in code",
          recap: {
            constLine: 'the value should never change',
            letLine: 'the value is expected to change',
            tie: "That's why **let** for score, **const** for birthYear. A good habit: **start with `const`**, and switch to `let` only when a value really needs to change.",
          },
        },
      ],
    },
  },
];
