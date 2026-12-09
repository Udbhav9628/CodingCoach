import React from 'react';
import { CodeBlock } from './CodeBlock';

interface MarkdownRendererProps {
  text: string;
  className?: string;
}

function renderInline(text: string): React.ReactNode[] {
  // Order matters: bold before italic.
  const nodes: React.ReactNode[] = [];
  const remaining = text;
  let key = 0;

  const inlineRegex = /(\*\*(.+?)\*\*)|(\*(.+?)\*)|(`([^`]+?)`)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = inlineRegex.exec(remaining)) !== null) {
    // Push text before this match
    if (match.index > lastIndex) {
      nodes.push(remaining.slice(lastIndex, match.index));
    }

    if (match[1]) {
      // **bold**
      nodes.push(
        <strong key={key++} className="font-semibold">
          {match[2]}
        </strong>,
      );
    } else if (match[3]) {
      // *italic*
      nodes.push(
        <em key={key++} className="italic">
          {match[4]}
        </em>,
      );
    } else if (match[5]) {
      // `inline code`
      nodes.push(
        <code
          key={key++}
          className="mx-0.5 break-words rounded-input bg-current/10 px-1.5 py-0.5 font-mono text-[0.9em]"
        >
          {match[6]}
        </code>,
      );
    }

    lastIndex = match.index + match[0].length;
  }

  // Push remaining text
  if (lastIndex < remaining.length) {
    nodes.push(remaining.slice(lastIndex));
  }

  return nodes;
}

interface Block {
  type: 'paragraph' | 'code' | 'h3' | 'list';
  content: string;
  language?: string;
  items?: string[];
}

function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  // Normalize literal \n sequences to actual newlines (from roadmap string escaping)
  const normalized = text.replace(/\\n/g, '\n');
  const lines = normalized.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    const fenceMatch = line.match(/^```(\w*)?/);
    if (fenceMatch) {
      const language = fenceMatch[1] || '';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push({ type: 'code', content: codeLines.join('\n'), language });
      continue;
    }

    const h3Match = line.match(/^###\s+(.+)/);
    if (h3Match) {
      blocks.push({ type: 'h3', content: h3Match[1] });
      i++;
      continue;
    }

    if (line.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith('- ')) {
        items.push(lines[i].slice(2));
        i++;
      }
      blocks.push({ type: 'list', content: '', items });
      continue;
    }

    if (line.trim() === '') {
      i++;
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].startsWith('```') &&
      !lines[i].startsWith('### ') &&
      !lines[i].startsWith('- ')
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push({ type: 'paragraph', content: paraLines.join('\n') });
  }

  return blocks;
}

function FencedCode({ code, language }: { code: string; language?: string }) {
  return (
    <div className="my-2 overflow-hidden rounded-card border border-code-line bg-code-bg">
      {language && (
        <div className="border-b border-code-line px-3 py-1">
          <span className="font-mono text-micro uppercase tracking-wider text-code-text-muted">
            {language}
          </span>
        </div>
      )}
      <div className="p-3">
        <CodeBlock code={code} language={language} />
      </div>
    </div>
  );
}

/** Markdown from the coach. It takes its colour and size from where it sits, so it reads on a light panel and a dark one. */
export function MarkdownRenderer({ text, className = '' }: MarkdownRendererProps) {
  if (!text) return null;

  const blocks = parseBlocks(text);

  return (
    <div className={`space-y-2 ${className}`}>
      {blocks.map((block, i) => {
        if (block.type === 'code') {
          return <FencedCode key={i} code={block.content} language={block.language} />;
        }

        if (block.type === 'h3') {
          return (
            <h3 key={i} className="pt-1 font-semibold">
              {renderInline(block.content)}
            </h3>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={i} className="space-y-1.5 pl-1">
              {(block.items ?? []).map((item, j) => (
                <li key={j} className="flex items-start gap-2">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-current opacity-60" />
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        // Paragraph — render inline formatting
        return (
          <p key={i} className="break-words">
            {renderInline(block.content)}
          </p>
        );
      })}
    </div>
  );
}
