// Just enough highlighting for the hero's own snippets (HTML, CSS, JSX, JS), in the editor's
// colours. Not a general tokenizer.

export type TokenKind = 'plain' | 'keyword' | 'string' | 'number' | 'punct' | 'property' | 'call';

const RULES: [TokenKind, RegExp][] = [
  ['string', /^"[^"]*"?/],
  ['call', /^<\/?[A-Za-z][\w]*/],
  ['keyword', /^(?:const|let|function|return|export|default|async|await|new|typeof|import|from)\b/],
  ['number', /^\d+(?:px|fr)?\b/],
  ['property', /^[a-z-]+(?==)/],
  ['property', /^[a-z-]+(?=:\s)/],
  ['call', /^[A-Za-z_$][\w$]*(?=\()/],
  ['plain', /^[A-Za-z_$₹][\w$-]*/],
  ['punct', /^[{}()[\]<>;=+.,:/&|!?]/],
  ['plain', /^\s+/],
  ['plain', /^./u],
];

export function tokenize(line: string): { kind: TokenKind; text: string }[] {
  const tokens: { kind: TokenKind; text: string }[] = [];
  let rest = line;
  while (rest) {
    for (const [kind, pattern] of RULES) {
      const match = pattern.exec(rest);
      if (!match) continue;
      const last = tokens[tokens.length - 1];
      if (last && last.kind === kind) last.text += match[0];
      else tokens.push({ kind, text: match[0] });
      rest = rest.slice(match[0].length);
      break;
    }
  }
  return tokens;
}

export const TOKEN_CLASS: Record<TokenKind, string> = {
  plain: 'text-code-fg',
  keyword: 'text-code-keyword',
  string: 'text-code-string',
  number: 'text-code-number',
  punct: 'text-code-punct',
  property: 'text-code-property',
  call: 'text-code-function',
};
