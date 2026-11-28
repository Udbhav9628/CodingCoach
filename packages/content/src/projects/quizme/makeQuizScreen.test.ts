// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { QUIZME_APP_FILES } from './quizmeApp';
import { MAKE_QUIZ_LESSON_1, MAKE_QUIZ_TEXT } from './makeQuizScreen';

it("has the words of the app's own Make a quiz screen, in its order", () => {
  const html = QUIZME_APP_FILES.find((f) => f.name === 'index.html')!.content;
  document.body.innerHTML = html.split('<body>')[1].split('</body>')[0];
  const screen = document.getElementById('view-create')!;
  const found = MAKE_QUIZ_TEXT.map(({ id }) => screen.querySelector(`#${id}`));
  expect(found.map((el) => el?.textContent)).toEqual(MAKE_QUIZ_TEXT.map((t) => t.text));
  // The heading and the line under it sit above the form; the tip sits under it.
  const form = screen.querySelector('#createForm')!;
  const [heading, sub, tip] = found as Element[];
  expect(heading.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(sub.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(tip.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
});

it('gives lesson 1 the same words in the same tags, without classes', () => {
  expect(MAKE_QUIZ_LESSON_1).toBe(
    "<h1>What are you studying?</h1>\n<p>Paste your notes. We'll write the questions.</p>\n<p>One unit at a time works best · Typed notes beat tables · Takes about 5 seconds</p>\n",
  );
});
