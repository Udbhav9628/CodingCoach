// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { QUIZME_APP_FILES } from './quizmeApp';
import { RESULT_CARD_TEXT } from './resultCard';

const source = (name: string) => QUIZME_APP_FILES.find((f) => f.name === name)!.content;

it("has the words the app's own script draws on the result screen", () => {
  // jsdom has no layout to scroll; the app scrolls to the top when it opens a screen.
  window.scrollTo = () => {};
  document.body.innerHTML = source('index.html').split('<body>')[1].split('</body>')[0];
  const written = RESULT_CARD_TEXT.map(({ id }) => document.getElementById(id)!.textContent);
  new Function(`${source('script.js')}\nreset("result");\nroute();`)();
  const drawn = RESULT_CARD_TEXT.map(({ id }) => document.getElementById(id)!.textContent);
  expect(written).toEqual(RESULT_CARD_TEXT.map((t) => t.text));
  expect(drawn).toEqual(written);
});
