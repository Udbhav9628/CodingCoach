// Just enough highlighting for the hero's code pane (Ledgerline's HTML, CSS and JS), in the
// editor's colours. Not a general tokenizer.

type TokenKind =
  'plain' | 'comment' | 'keyword' | 'string' | 'number' | 'punct' | 'property' | 'call';

const RULES: [TokenKind, RegExp][] = [
  ['comment', /^\/\/.*/],
  ['string', /^"[^"]*"?/],
  ['string', /^'[^']*'?/],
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
  comment: 'text-code-comment',
  keyword: 'text-code-keyword',
  string: 'text-code-string',
  number: 'text-code-number',
  punct: 'text-code-punct',
  property: 'text-code-property',
  call: 'text-code-function',
};
