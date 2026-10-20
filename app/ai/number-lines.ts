/** The learner's code with real line numbers, so the model can name a line. */
export function numberLines(code: string): string {
  return code
    .split('\n')
    .map((line, i) => `${i + 1}: ${line}`)
    .join('\n');
}
