'use client';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import type { CSSProperties } from 'react';

// Matches the app's dark background (#1a1b26 — Tokyo Night-ish)
const theme: Record<string, CSSProperties> = {
  'code[class*="language-"]': {
    color: '#a9b1d6',
    background: 'none',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: '13.5px',
    lineHeight: '1.65',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    overflowWrap: 'anywhere',
  },
  'pre[class*="language-"]': {
    background: 'none',
    margin: 0,
    padding: 0,
    overflow: 'hidden',
  },
  comment: { color: '#565f89', fontStyle: 'italic' },
  punctuation: { color: '#89ddff' },
  operator: { color: '#89ddff' },
  keyword: { color: '#bb9af7' }, // purple — const, return, function
  'class-name': { color: '#e0af68' },
  function: { color: '#7aa2f7' }, // blue — method names
  string: { color: '#9ece6a' }, // green
  number: { color: '#ff9e64' }, // orange
  boolean: { color: '#ff9e64' }, // orange — true / false
  'template-string': { color: '#9ece6a' },
  'template-literal': { color: '#9ece6a' },
  'attr-name': { color: '#73daca' },
  property: { color: '#73daca' }, // teal — object keys
  'maybe-class-name': { color: '#e0af68' },
  parameter: { color: '#e0af68' },
  arrow: { color: '#89ddff' },
};

interface CodeBlockProps {
  code: string;
  language?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, language = 'javascript' }) => (
  <SyntaxHighlighter
    language={language}
    style={theme}
    wrapLongLines
    PreTag="div"
    CodeTag="code"
    codeTagProps={{ style: { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } }}
    customStyle={{
      background: 'none',
      margin: 0,
      padding: '14px 16px',
      lineHeight: '1.65',
      overflow: 'hidden',
    }}
  >
    {code}
  </SyntaxHighlighter>
);
