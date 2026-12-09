import { QUIZME_NAME } from '../constants';

// The page the HTML lessons build, in the frame Lesson 1 teaches: every lesson after it starts from the last
// one's page and grades against the next one, so all of them share this frame.

/** A whole page: the frame every HTML file has, with `inside` (lines indented for their place) in its body. */
export const htmlPage = (inside: string) => `<!DOCTYPE html>
<html>
  <head>
    <title>${QUIZME_NAME}</title>
  </head>
  <body>
${inside}  </body>
</html>`;

/** Lines moved in for their place in body. */
export const inBody = (lines: string) =>
  lines
    .split('\n')
    .filter(Boolean)
    .map((line) => `    ${line}\n`)
    .join('');
