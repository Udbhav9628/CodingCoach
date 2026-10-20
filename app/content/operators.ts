import type { LessonSource } from './lessons';

// Theory the coach can open from the Nilaya order page. The exercises these
// beats used to lead into are gone: when the lesson ends, the learner is back
// on the project.

export const operatorLessons: LessonSource[] = [
  {
    id: 'operators-1',
    title: 'Operators create new values',
    topicId: 'operators',
    topicTitle: 'Operators: doing things with values',
    theory: {
      title: 'Operators create new values',
      beats: [
        {
          kind: 'operate',
          concept: 'operator-creates-value',
          coach:
            'A food order: pasta at ₹260, and the customer wants three. The receipt needs a Subtotal line. Watch where that number comes from.',
          left: {
            label: 'price',
            value: '260',
          },
          op: '*',
          right: {
            label: 'quantity',
            value: '3',
          },
          result: {
            label: 'subtotal',
            value: '780',
          },
          panel: {
            title: 'Order Receipt',
            icon: '🧾',
            rows: [
              {
                id: 'price',
                label: 'Pasta',
                value: '₹260',
              },
              {
                id: 'qty',
                label: 'Quantity',
                value: '3',
              },
              {
                id: 'subtotal',
                label: 'Subtotal',
                value: '₹780',
                working: '260 * 3',
                dividerAbove: true,
                from: ['price', 'qty'],
                after: 'result',
              },
            ],
            reveal: [['price'], ['qty'], ['subtotal']],
          },
          actionLabel: 'Work out the subtotal',
          code: 'const subtotal = price * quantity;',
          payoff:
            'The `*` in that line is called an **operator**, and `price * quantity` is an **expression**. It *read* both values and handed back a new one — neither original moved, which is why the receipt can still print the price per item.',
          swap: {
            intro: 'The other three work exactly the same way. Tap one.',
            name: 'answer',
            left: '12',
            right: '4',
            ops: [
              {
                op: '+',
                result: '16',
                means: 'add',
              },
              {
                op: '-',
                result: '8',
                means: 'subtract',
              },
              {
                op: '*',
                result: '48',
                means: 'multiply',
              },
              {
                op: '/',
                result: '3',
                means: 'divide',
              },
            ],
          },
        },
        {
          kind: 'predict',
          concept: 'operator-creates-value',
          prompt:
            'Here is that receipt. The Subtotal line has just been worked out — so what does the **Price** line above it show now?',
          panel: {
            title: 'Order Receipt',
            icon: '🧾',
            rows: [
              {
                id: 'price',
                label: 'Pasta',
                value: '₹260',
                tag: 'still ₹260',
                tagAfter: 'solved',
              },
              {
                id: 'qty',
                label: 'Quantity',
                value: '3',
                tag: 'still 3',
                tagAfter: 'solved',
              },
              {
                id: 'subtotal',
                label: 'Subtotal',
                value: '₹780',
                working: '260 * 3',
                dividerAbove: true,
                from: ['price', 'qty'],
              },
            ],
            point: 'price',
          },
          contextCode:
            'const price = 260;\nconst quantity = 3;\nconst subtotal = price * quantity;',
          focus: 'price * quantity',
          focusExplain: 'reads both values — takes nothing out of either one',
          showOutput: false,
          options: [
            {
              label: '₹260',
              correct: true,
              feedback:
                'Exactly. `price` was **read**, not spent. The new amount went somewhere new — into `subtotal`.',
            },
            {
              label: '₹780',
              feedback:
                "That's the new amount, and it went into `subtotal`. Nothing was ever put back into `price` — it still says 260, which is why the receipt can print both lines.",
            },
            {
              label: '₹0',
              feedback:
                "Nothing gets emptied. Reading a value doesn't take it away — `price` still says 260.",
            },
          ],
        },
      ],
    },
  },
  {
    id: 'operators-2',
    title: 'One `+` at a time',
    topicId: 'operators',
    topicTitle: 'Operators: doing things with values',
    theory: {
      title: 'One `+` at a time',
      beats: [
        {
          kind: 'machine',
          concept: 'plus-two-jobs',
          coach:
            "`+` can do **two different things** in JavaScript. Here are two real lines from Ram's `script.js`. Run the first one.",
          actionLabel: 'Run this line',
          stepped: true,
          ask: 'What does `+` do here: **add** them, or **join** them?',
          nextLabel: 'Next line',
          lanes: [
            {
              left: '640',
              op: '+',
              right: '45',
              leftName: 'subtotal',
              rightName: 'delivery',
              machine: {
                icon: '🔢',
                label: 'Add',
              },
              result: '685',
              tone: 'amber',
              note: 'Two numbers, so `+` **adds** them. That one lands on the **Total** line.',
            },
            {
              left: '"₹"',
              op: '+',
              right: '640',
              leftName: 'currency',
              rightName: 'subtotal',
              machine: {
                icon: '📝',
                label: 'Join',
              },
              result: '"₹640"',
              tone: 'sky',
              leftTone: 'sky',
              rightTone: 'amber',
              decide: true,
              note: 'When one side is **text**, `+` **joins** the two values into text.',
              wrong:
                'Adding needs **two numbers**. Look at the left side: `"₹"` is in quotes, so it\'s text.',
            },
          ],
          payoff:
            'Two numbers: `+` **adds**. One side text: `+` **joins**, and the result is **text**.',
          mirror: {
            at: [
              {
                when: 'start',
                code: {
                  line: 'total = subtotal + delivery;',
                },
              },
              {
                when: 'line-1',
                code: {
                  line: 'total = subtotal + delivery;',
                  expr: 'subtotal + delivery',
                },
                point: '',
              },
              {
                when: 'lane-1',
                point: '#total',
                flash: ['#total'],
              },
              {
                when: 'line-2',
                code: {
                  line: '#subtotal").textContent = currency + subtotal',
                  expr: 'currency + subtotal',
                },
                point: '',
              },
              {
                when: 'lane-2',
                point: '#subtotal',
                flash: ['#subtotal'],
              },
              {
                when: 'done',
                point: '',
              },
            ],
          },
        },
        {
          kind: 'reduce',
          concept: 'plus-left-to-right',
          coach: 'Now **both jobs on one line**: text, then two numbers.',
          values: [
            {
              text: '"₹"',
              kind: 'text',
            },
            {
              text: '640',
              kind: 'number',
            },
            {
              text: '45',
              kind: 'number',
            },
          ],
          ops: ['+', '+'],
          predict: {
            prompt: 'What will JavaScript produce?',
            options: [
              {
                label: '"₹685"',
                feedback:
                  'You guessed `"₹685"`, which is how a person reads it. JavaScript never added `640` and `45` to each other.',
              },
              {
                label: '"₹64045"',
                correct: true,
                feedback: 'You called it: `"₹64045"`.',
              },
              {
                label: 'Error',
                feedback:
                  'No error. JavaScript mixes text and numbers happily; it just decides each `+` as it reaches it.',
              },
            ],
          },
          pickFirst: {
            prompt: '**Tap the two values** JavaScript puts together first.',
            right:
              'Exactly. JavaScript starts at the **left**, `"₹"` and `640`, and handles **one `+` at a time**.',
            wrong:
              "That's how a person reads it: `640` and `45` look like they belong together. **JavaScript doesn't look ahead.** It handles one `+` at a time, starting from the left.",
          },
          stepLabel: 'Run the next `+`',
          steps: [
            {
              result: {
                text: '"₹640"',
                kind: 'text',
              },
            },
            {
              result: {
                text: '"₹64045"',
                kind: 'text',
              },
            },
          ],
          recap: true,
          payoff:
            'JavaScript handles **one `+` at a time, from left to right**. The result of each step becomes the **next value**, so once text appears, the next `+` joins onto that text.',
          mirror: {
            at: [
              {
                when: 'start',
                point: '',
              },
            ],
          },
        },
        {
          kind: 'predict',
          concept: 'plus-left-to-right',
          prompt:
            "Now look at Ram's confirmation. The Total is right: `640 + 45` is `685`. But the confirmation says `₹64045`. **Where does the highlighted part first become text?**",
          contextCode:
            'const message = "Order placed! " + customerName +\n  " paid " + currency + subtotal + delivery + " for " + quantity + " × " + productName + ".";',
          focus: 'currency + subtotal + delivery',
          showOutput: false,
          options: [
            {
              label: 'currency',
              correct: true,
              feedback:
                'Right: `currency` is `"₹"`, and the sentence before it is text too, so each amount gets **joined**, never added. **The problem isn\'t the numbers.** The line becomes text **before** `delivery` is added. How could you make the two amounts become one number before they\'re joined to the text?',
            },
            {
              label: 'subtotal',
              feedback:
                '`subtotal` is `640`, a number. Look one step to its left: what does it meet?',
            },
            {
              label: 'delivery',
              feedback:
                '`delivery` is `45`, a number. By the time JavaScript reaches it, the line has already been text for a while. Look further left.',
            },
          ],
          trail: [
            {
              code: '"…paid ₹" + 640',
              result: '"…paid ₹640"',
            },
            {
              code: '"…paid ₹640" + 45',
              result: '"…paid ₹64045"',
            },
          ],
          continueLabel: "Fix Ram's confirmation",
          mirror: {
            at: [
              {
                when: 'start',
                set: [
                  {
                    selector: '#confirmation',
                    hidden: false,
                  },
                  {
                    selector: '#message',
                    text: 'Order placed! Ram paid ₹64045 for 2 × Margherita.',
                  },
                ],
                point: '#message',
              },
              {
                when: 'solved',
                point: '#message',
                flash: ['#message', '#total'],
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
          '<div class="checkout">\n  <header class="checkout__head">\n    <span class="checkout__brand">🧾 Order</span>\n    <span class="checkout__who" id="customer"></span>\n  </header>\n\n  <div class="item">\n    <div class="item__name" id="product"></div>\n    <div class="item__price" id="price"></div>\n    <div class="qty">\n      <button id="remove" aria-label="One less">−</button>\n      <span id="qty" class="pill"></span>\n      <button id="add" aria-label="One more">+</button>\n    </div>\n  </div>\n\n  <div class="row">\n    <span class="label">Subtotal</span>\n    <span id="subtotal" class="amount"></span>\n  </div>\n\n  <div class="row">\n    <span class="label">Delivery</span>\n    <span id="delivery" class="amount"></span>\n  </div>\n\n  <div class="row row--pay">\n    <span class="label">Total</span>\n    <span id="total" class="amount amount--pay"></span>\n  </div>\n\n  <div class="actions">\n    <button id="place" class="place">Place order</button>\n  </div>\n\n  <div id="confirmation" class="confirmation" hidden>\n    <span class="confirmation__tick">✓</span>\n    <span id="message"></span>\n  </div>\n</div>\n',
        readOnly: true,
      },
      {
        name: 'styles.css',
        language: 'css',
        content:
          ':root {\n  --surface: #16171f;\n  --border: #2a2c37;\n  --text: #e6e8ef;\n  --muted: #8b90a3;\n  --accent: #4ade80;\n}\n\nbody {\n  margin: 0;\n  padding: 22px;\n  background: #0f1017;\n  color: var(--text);\n  font-family: system-ui, -apple-system, sans-serif;\n}\n\n.checkout {\n  max-width: 350px;\n  margin: 0 auto;\n  background: var(--surface);\n  border: 1px solid var(--border);\n  border-radius: 14px;\n  overflow: hidden;\n}\n\n.checkout__head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 13px 18px;\n  border-bottom: 1px solid var(--border);\n}\n\n.checkout__brand {\n  font-size: 11px;\n  font-weight: 700;\n  letter-spacing: 0.12em;\n  text-transform: uppercase;\n  color: var(--muted);\n}\n\n.checkout__who { font-size: 12px; font-weight: 600; color: var(--muted); }\n\n.item {\n  display: grid;\n  grid-template-columns: 1fr auto;\n  gap: 4px 12px;\n  padding: 15px 18px;\n  border-bottom: 1px solid var(--border);\n}\n\n.item__name { font-size: 15px; font-weight: 700; }\n.item__price { font-size: 13px; color: var(--muted); text-align: right; }\n\n.qty {\n  grid-column: 1 / -1;\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  margin-top: 6px;\n}\n\n.pill {\n  min-width: 32px;\n  text-align: center;\n  padding: 4px 10px;\n  border: 1px solid var(--border);\n  border-radius: 999px;\n  font-weight: 700;\n  font-size: 13px;\n}\n\n.qty button {\n  width: 28px;\n  height: 28px;\n  border: 1px solid var(--border);\n  border-radius: 8px;\n  background: #1e202b;\n  color: var(--text);\n  font-size: 15px;\n  font-weight: 700;\n  cursor: pointer;\n}\n\n.qty button:hover { background: #272a38; }\n\n.row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 12px 18px;\n}\n\n.row--pay { border-top: 1px dashed var(--border); background: rgba(255, 255, 255, 0.02); }\n\n.label { font-size: 12px; color: var(--muted); }\n\n.amount { font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; }\n.amount--pay { font-size: 21px; font-weight: 800; color: var(--accent); }\n\n.actions { padding: 14px 18px 16px; border-top: 1px solid var(--border); }\n\n.place {\n  width: 100%;\n  padding: 11px;\n  border: none;\n  border-radius: 10px;\n  background: var(--accent);\n  color: #06210f;\n  font-size: 14px;\n  font-weight: 800;\n  cursor: pointer;\n}\n\n.place:hover { filter: brightness(1.08); }\n\n.confirmation {\n  display: flex;\n  gap: 10px;\n  align-items: flex-start;\n  margin: 0 18px 18px;\n  padding: 12px 14px;\n  border-radius: 10px;\n  background: rgba(74, 222, 128, 0.08);\n  border: 1px solid rgba(74, 222, 128, 0.25);\n  font-size: 13px;\n  line-height: 1.5;\n}\n\n.confirmation[hidden] { display: none; }\n.confirmation__tick { color: var(--accent); font-weight: 800; }\n',
        readOnly: true,
      },
      {
        name: 'script.js',
        language: 'javascript',
        content:
          '// ─── Order data ───────────────────────────────────────────\nconst customerName = "Ram";\nconst productName = "Margherita";\nconst currency = "₹";\n\nconst price = 320;    // per margherita\nconst delivery = 45;  // flat, once per order\n\nlet quantity = 2;\nlet subtotal = 0;\nlet total = 0;\n\n// Work the amounts out from whatever the data currently says\nfunction recalculate() {\n  subtotal = price * quantity;\n  total = subtotal + delivery;\n}\n\n// Paint the receipt\nfunction renderReceipt() {\n  recalculate();\n  document.querySelector("#customer").textContent = customerName;\n  document.querySelector("#product").textContent = productName;\n  document.querySelector("#price").textContent = currency + price + " each";\n  document.querySelector("#qty").textContent = quantity;\n  document.querySelector("#subtotal").textContent = currency + subtotal;\n  document.querySelector("#delivery").textContent = currency + delivery;\n  document.querySelector("#total").textContent = currency + total;\n\n  // Changing the order means it hasn\'t been placed yet\n  document.querySelector("#confirmation").hidden = true;\n}\n\n// Place order: confirm what the customer paid\nfunction placeOrder() {\n  recalculate();\n  const message = "Order placed! " + customerName +\n    " paid " + currency + subtotal + delivery + " for " + quantity + " × " + productName + ".";\n\n  document.querySelector("#message").textContent = message;\n  document.querySelector("#confirmation").hidden = false;\n}\n\n// The + and − buttons: the customer changes how many they want\nfunction addOne() {\n  quantity = quantity + 1;\n  renderReceipt();\n}\n\nfunction removeOne() {\n  quantity = quantity - 1;\n  renderReceipt();\n}\n\ndocument.querySelector("#add").addEventListener("click", addOne);\ndocument.querySelector("#remove").addEventListener("click", removeOne);\ndocument.querySelector("#place").addEventListener("click", placeOrder);\n\nrenderReceipt();\n',
      },
    ],
  },
  {
    id: 'operators-3',
    title: 'Operators can ask questions',
    topicId: 'operators',
    topicTitle: 'Operators: doing things with values',
    theory: {
      title: 'Operators can ask questions',
      beats: [
        {
          kind: 'ask',
          concept: 'comparison-produces-boolean',
          coach:
            'The sign says you must be **120 cm or more** to ride. Aarav is 110 cm. Tap **+** to make him grow, and watch what the code does.',
          name: 'height',
          resultName: 'canRide',
          initial: 110,
          min: 95,
          max: 140,
          step: 5,
          limit: 120,
          op: '>=',
          valueLabel: "Aarav's height",
          unpack: true,
          payoff:
            "`>=` means **or more**. JavaScript puts Aarav's height into the line, asks *is 110 120 or more?*, and gets a yes or a no: `true` or `false`. A yes/no value is called a **boolean**. `>=` is called a **comparison operator**, because it compares two values.",
        },
        {
          kind: 'ask',
          concept: 'comparison-produces-boolean',
          coach:
            'Other rides have other signs. Aarav is 120 cm, right on the line. Tap each sign and see if he can ride.',
          name: 'height',
          resultName: 'canRide',
          initial: 120,
          min: 95,
          max: 140,
          step: 5,
          limit: 120,
          op: '>=',
          valueLabel: "Aarav's height",
          unpack: true,
          ops: {
            intro: 'Tap each sign:',
            list: ['>=', '>', '<', '<='],
          },
          payoff:
            'Look at 120. `>=` and `<=` say **yes**, `>` and `<` say **no**. The `=` means *the line itself counts*.',
        },
      ],
    },
  },
  {
    id: 'operators-4',
    title: 'Two questions, one answer',
    topicId: 'operators',
    topicTitle: 'Operators: doing things with values',
    theory: {
      title: 'Two questions, one answer',
      beats: [
        {
          kind: 'ask',
          concept: 'logical-and',
          coach:
            "The roller coaster's safety bar doesn't fit very tall riders either, so the sign has **two** lines now: 120 cm or more, **and** less than 190 cm. Aarav is 110 cm. Tap **+** and take him all the way up.",
          name: 'height',
          resultName: 'canRide',
          initial: 110,
          min: 100,
          max: 200,
          step: 10,
          limit: 120,
          op: '>=',
          and: {
            op: '<',
            limit: 190,
          },
          sign: '120 cm or more and less than 190 cm',
          ruler: {
            from: 80,
            to: 210,
            tick: 20,
          },
          valueLabel: "Aarav's height",
          payoff:
            'Each line on the ruler is its own question, and each one has `height` in it. `&&` means **and**: it joins the two answers and hands back `true` only when **both** are `true`. Below the band the first question said no; above it, the second one did — one `false` is enough. `&&` is a **logical operator**.',
        },
        {
          kind: 'predict',
          concept: 'logical-and-whole-questions',
          prompt:
            'A friend writes the sign the way you would say it: "120 or more **and** less than 190". What happens when this runs?',
          contextCode: 'const height = 150;\nconst canRide = height >= 120 && < 190;',
          focus: '< 190',
          focusExplain: 'the right-hand side of &&',
          outputValue: "SyntaxError: Unexpected token '<'",
          options: [
            {
              label: 'true',
              feedback:
                'It never gets to an answer. The right side of `&&` is `< 190` — less than 190, but **what** is? Each side has to be a whole question, so JavaScript stops with an error.',
            },
            {
              label: 'false',
              feedback:
                "It never gets to an answer. `< 190` is only half a question — there's nothing on its left — so JavaScript can't run the line at all.",
            },
            {
              label: 'An error',
              correct: true,
              feedback:
                'Right. In English, "and less than 190" works because you know it\'s still about height. JavaScript reads each side of `&&` on its own, and `< 190` has nothing on its left. Each side needs its own `height`.',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'operators-5',
    title: 'Either way in',
    topicId: 'operators',
    topicTitle: 'Operators: doing things with values',
    theory: {
      title: 'Either way in',
      beats: [
        {
          kind: 'ask',
          concept: 'logical-or',
          coach:
            'Shorter riders can go on too — if a **grown-up** rides with them. So the sign says: 120 cm or more, **or** with a grown-up. Aarav is 110 cm, on his own. Bring him a grown-up. Then send the grown-up away and make Aarav taller instead.',
          name: 'height',
          resultName: 'canRide',
          initial: 110,
          min: 100,
          max: 140,
          step: 10,
          limit: 120,
          op: '>=',
          or: {
            name: 'withAdult',
            initial: false,
            on: 'A grown-up rides with Aarav',
            off: 'The grown-up steps away',
          },
          sign: '120 cm or more, or with a grown-up',
          ruler: {
            from: 80,
            to: 180,
            tick: 20,
          },
          valueLabel: "Aarav's height",
          payoff:
            '`||` means **or**: it joins two answers and hands back `true` when **either** one is `true`. Being tall enough got him on; a grown-up got him on. Only when both said no did the gate stay shut. `||` is a **logical operator**, like `&&`.',
        },
        {
          kind: 'predict',
          concept: 'logical-or-both',
          prompt:
            'Kabir is 150 cm — **and** his mum is riding with him. Both ways in are yes. What does `canRide` hold?',
          contextCode:
            'const height = 150;\nconst withAdult = true;\nconst canRide = height >= 120 || withAdult;',
          focus: 'height >= 120 || withAdult',
          focusExplain: 'both sides are true here',
          options: [
            {
              label: 'true',
              correct: true,
              feedback:
                'Right. Either one is enough, and both is fine too. `||` only hands back `false` when **both** sides are `false`.',
            },
            {
              label: 'false',
              feedback:
                'In everyday English "or" sometimes means "one or the other, not both". `||` doesn\'t: when both sides are `true`, it\'s still `true`. Kabir gets on.',
            },
            {
              label: 'An error',
              feedback:
                'No error — both sides are whole questions: `height >= 120` and `withAdult`. And since either one being `true` is enough, it hands back `true`.',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'operators-6',
    title: 'The opposite',
    topicId: 'operators',
    topicTitle: 'Operators: doing things with values',
    theory: {
      title: 'The opposite',
      beats: [
        {
          kind: 'predict',
          concept: 'logical-not',
          prompt:
            "Dev is 100 cm and on his own, so `canRide` is `false`. Children who can't ride wait at the side. What does `!canRide` hold?",
          gloss: '`!` means **not**. It goes in front of a true-or-false.',
          contextCode: 'const canRide = false;\nconst mustWait = !canRide;',
          focus: '!canRide',
          focusExplain: 'not canRide: the opposite answer',
          options: [
            {
              label: 'true',
              correct: true,
              feedback:
                '`!` flips the answer: not `false` is `true`, so Dev waits. `!` is the third **logical operator**, after `&&` and `||`.',
            },
            {
              label: 'false',
              feedback:
                "That's `canRide` itself. The `!` in front flips it: not `false` is `true`. Dev can't ride, so he does wait.",
            },
            {
              label: 'An error',
              feedback:
                'No error. `!` works on any true-or-false. It flips `false` to `true`, so Dev waits.',
            },
          ],
        },
        {
          kind: 'predict',
          concept: 'logical-not-true',
          prompt: 'Kabir is 150 cm, so `canRide` is `true`. What does `!canRide` hold now?',
          contextCode: 'const canRide = true;\nconst mustWait = !canRide;',
          focus: '!canRide',
          focusExplain: 'not true',
          options: [
            {
              label: 'false',
              correct: true,
              feedback:
                "Not `true` is `false`. Kabir rides, so he doesn't wait. Whatever `canRide` says, `!canRide` says the opposite.",
            },
            {
              label: 'true',
              feedback:
                "`!` always flips. `canRide` is `true`, so `!canRide` is `false`: Kabir rides and doesn't wait.",
            },
          ],
        },
      ],
    },
  },
];
