'use client';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import type { CSSProperties } from 'react';
import { MONO_FONT_STACK } from './fonts';

// Reads the code-* tokens in globals.css, so it matches the code panels around it.
const theme: Record<string, CSSProperties> = {
  'code[class*="language-"]': {
    color: 'var(--color-code-plain)',
    background: 'none',
    fontFamily: MONO_FONT_STACK,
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
  comment: { color: 'var(--color-code-comment)', fontStyle: 'italic' },
  punctuation: { color: 'var(--color-code-punct)' },
  operator: { color: 'var(--color-code-punct)' },
  keyword: { color: 'var(--color-code-keyword)' },
  'class-name': { color: 'var(--color-code-class)' },
  function: { color: 'var(--color-code-function)' },
  string: { color: 'var(--color-code-string)' },
  number: { color: 'var(--color-code-number)' },
  boolean: { color: 'var(--color-code-number)' },
  'template-string': { color: 'var(--color-code-string)' },
  'template-literal': { color: 'var(--color-code-string)' },
  'attr-name': { color: 'var(--color-code-property)' },
  property: { color: 'var(--color-code-property)' },
  'maybe-class-name': { color: 'var(--color-code-class)' },
  parameter: { color: 'var(--color-code-class)' },
  arrow: { color: 'var(--color-code-punct)' },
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
