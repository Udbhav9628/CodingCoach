/** How long a line takes to read, so a line with no voice still holds for about as long as it would be said. */
export function holdFor(text: string): number {
  return Math.max(2200, text.split(/\s+/).length * 330);
}
