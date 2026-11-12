// What the coach waits for while the learner edits their own file. Read from the source text, so
// each one works on a half-typed page.

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');

const textIn = (el: Element) => el.textContent?.trim() ?? '';

export function firstText(html: string, selector: string): string | undefined {
  return parse(html).querySelector(selector)?.textContent?.trim();
}

export function hasElements(html: string, selector: string, count: number): boolean {
  const found = [...parse(html).querySelectorAll(selector)].filter((el) => textIn(el));
  return found.length >= count;
}

export function sourceHolds(source: string, rule: { has?: string; lacks?: string }): boolean {
  if (rule.has !== undefined && !source.includes(rule.has)) return false;
  if (rule.lacks !== undefined && source.includes(rule.lacks)) return false;
  return true;
}
