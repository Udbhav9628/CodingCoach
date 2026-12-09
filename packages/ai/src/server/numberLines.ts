/** The learner's code with real line numbers, so the model can name a line. `start` is the
 *  number of the first line, for a piece cut out of a file. */
export function numberLines(code: string, start = 1): string {
  return code
    .split('\n')
    .map((line, i) => `${start + i}: ${line}`)
    .join('\n');
}
