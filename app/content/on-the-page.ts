import type { LessonSource } from './lessons';

// Theory the coach can open from the Nilaya order page. The exercises these
// beats used to lead into are gone: when the lesson ends, the learner is back
// on the project.

export const onThePageLessons: LessonSource[] = [
  {
    id: 'on-the-page-1',
    title: 'From the console to the page',
    topicId: 'on-the-page',
    topicTitle: 'Putting values on the page',
    theory: {
      title: 'From the console to the page',
      beats: [
        {
          kind: 'predict',
          concept: 'dom-text',
          prompt:
            'The card on the right has an empty heading with `id="product"`. What does it show after this line runs?',
          gloss:
            '`document.querySelector("#product")` finds the element whose id is product. `.textContent =` sets the text it shows.',
          contextCode:
            'const product = "Canvas Tote Bag";\ndocument.querySelector("#product").textContent = product;',
          focus: 'document.querySelector("#product").textContent = product',
          focusExplain: 'find the element with id="product", then set its text',
          showOutput: false,
          options: [
            {
              label: 'Canvas Tote Bag',
              correct: true,
              feedback:
                'Right. Each part of a page is an **element**, and `id="product"` is this one\'s **id**: its name. `document.querySelector("#product")` finds it, and `.textContent =` puts your value in it.',
            },
            {
              label: 'product',
              feedback:
                "There are no quotes around `product`, so it's the variable: its value lands on the card, not the word. The card shows Canvas Tote Bag.",
            },
            {
              label: 'Nothing: it goes to the console',
              feedback:
                '`console.log` goes to the console. This line talks to the page: it finds the element and sets its text, so the card shows Canvas Tote Bag.',
            },
          ],
          mirror: {
            at: [
              {
                when: 'start',
                point: '#product',
              },
              {
                when: 'solved',
                set: [
                  {
                    selector: '#product',
                    text: 'Canvas Tote Bag',
                  },
                ],
                flash: ['#product'],
              },
            ],
          },
        },
      ],
    },
    files: [
      {
        name: 'index.html',
        language: 'html',
        content:
          '<!DOCTYPE html>\n<html>\n  <head>\n    <title>Deal of the day</title>\n    <link rel="stylesheet" href="styles.css" />\n  </head>\n  <body>\n    <div class="deal">\n      <p class="deal__tag">DEAL OF THE DAY</p>\n      <h1 class="deal__name" id="product"></h1>\n      <p class="deal__price"><span id="price"></span> <s id="wasPrice"></s></p>\n      <p class="deal__save" id="saving"></p>\n    </div>\n    <script src="script.js"></script>\n  </body>\n</html>\n',
        readOnly: true,
      },
      {
        name: 'styles.css',
        language: 'css',
        content:
          'body {\n  margin: 0;\n  padding: 24px;\n  background: #0f1017;\n  color: #e6e8ef;\n  font-family: system-ui, -apple-system, sans-serif;\n}\n\n.deal {\n  max-width: 320px;\n  margin: 0 auto;\n  padding: 20px;\n  border: 1px solid #2a2c37;\n  border-radius: 14px;\n  background: #16171f;\n}\n\n.deal__tag { margin: 0; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; color: #fbbf24; }\n.deal__name { margin: 8px 0 10px; font-size: 20px; }\n.deal__price { margin: 0; font-size: 22px; font-weight: 800; }\n.deal__price s { margin-left: 6px; font-size: 14px; font-weight: 500; color: #8b90a3; }\n.deal__save { margin: 6px 0 0; font-size: 13px; font-weight: 600; color: #4ade80; }\n',
        readOnly: true,
      },
      {
        name: 'script.js',
        language: 'javascript',
        content:
          '// Today\'s deal\nconst product = "Canvas Tote Bag";\nconst price = 499;\nconst wasPrice = 799;\n\n// Onto the page\ndocument.querySelector("#product").textContent = product;\n',
      },
    ],
  },
  {
    id: 'on-the-page-2',
    title: 'Showing and hiding',
    topicId: 'on-the-page',
    topicTitle: 'Putting values on the page',
    theory: {
      title: 'Showing and hiding',
      beats: [
        {
          kind: 'predict',
          concept: 'dom-hidden',
          prompt:
            'A shop is open. Its page has a "Closed" sign. After this line, is the sign showing?',
          gloss: '`.hidden = true` hides an element. `.hidden = false` shows it.',
          contextCode:
            'const isOpen = true;\ndocument.querySelector("#closedSign").hidden = isOpen;',
          focus: '.hidden = isOpen',
          focusExplain: 'hide the sign when isOpen is true',
          showOutput: false,
          options: [
            {
              label: 'No, it is hidden',
              correct: true,
              feedback:
                '`isOpen` is `true`, so `.hidden` becomes `true` and the Closed sign disappears. Exactly right for an open shop.',
            },
            {
              label: 'Yes, it shows',
              feedback:
                '`.hidden = true` hides it. `isOpen` is `true`, so the Closed sign is hidden.',
            },
          ],
        },
        {
          kind: 'predict',
          concept: 'dom-hidden-not',
          prompt:
            'Now a "Welcome in!" sign that should show only while the shop is open. Which line does that?',
          contextCode: 'const isOpen = true;',
          showOutput: false,
          options: [
            {
              label: '.hidden = isOpen',
              feedback:
                'That hides the sign when the shop IS open: the wrong way round. Hidden has to be the opposite of open.',
            },
            {
              label: '.hidden = !isOpen',
              correct: true,
              feedback:
                '`!isOpen` is the opposite of open: `false` while open (shown), `true` when closed (hidden). `!` turns "show it when" into "hide it when".',
            },
          ],
        },
      ],
    },
  },
];
