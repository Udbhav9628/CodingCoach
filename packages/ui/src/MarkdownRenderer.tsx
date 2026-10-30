import React from 'react';

/**
 * Lightweight Markdown renderer for AI tutor responses.
 * Supports: **bold**, *italic*, `inline code`, ```code blocks```, and line breaks.
 * No external dependencies.
 */

interface MarkdownRendererProps {
  text: string;
  className?: string;
}

function renderInline(text: string): React.ReactNode[] {
  // Order matters — process bold first, then italic, then inline code
  // Pattern: split by tokens, reassemble with React nodes
  const nodes: React.ReactNode[] = [];
  const remaining = text;
  let key = 0;

  // Regex matches: **bold**, *italic*, `code`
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
        <strong key={key++} className="text-white font-semibold">
          {match[2]}
        </strong>,
      );
    } else if (match[3]) {
      // *italic*
      nodes.push(
        <em key={key++} className="text-gray-300 italic">
          {match[4]}
        </em>,
      );
    } else if (match[5]) {
      // `inline code`
      nodes.push(
        <code
          key={key++}
          className="bg-white/10 text-blue-200 px-1.5 py-0.5 rounded font-mono text-[12.5px] mx-0.5 break-words"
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

    // H3 heading
    const h3Match = line.match(/^###\s+(.+)/);
    if (h3Match) {
      blocks.push({ type: 'h3', content: h3Match[1] });
      i++;
      continue;
    }

    // Bullet list — collect consecutive `- ` lines
    if (line.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith('- ')) {
        items.push(lines[i].slice(2));
        i++;
      }
      blocks.push({ type: 'list', content: '', items });
      continue;
    }

    // Blank line — skip
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Regular paragraph — collect consecutive non-blank, non-fence lines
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

function CodeBlock({ code, language }: { code: string; language?: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-[#0d1117] overflow-hidden my-2 shadow-sm">
      {language && (
        <div className="px-3 py-1 border-b border-white/5 bg-white/[0.02]">
          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">
            {language}
          </span>
        </div>
      )}
      <pre className="px-4 py-3 overflow-x-auto">
        <code className="font-mono text-[13px] leading-relaxed text-blue-200 whitespace-pre-wrap break-words">
          {code}
        </code>
      </pre>
    </div>
  );
}

export function MarkdownRenderer({ text, className = '' }: MarkdownRendererProps) {
  if (!text) return null;

  const blocks = parseBlocks(text);

  return (
    <div className={`space-y-4 ${className}`}>
      {blocks.map((block, i) => {
        if (block.type === 'code') {
          return <CodeBlock key={i} code={block.content} language={block.language} />;
        }

        if (block.type === 'h3') {
          return (
            <h3 key={i} className="text-[14px] font-semibold text-white/90 tracking-tight pt-1">
              {renderInline(block.content)}
            </h3>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={i} className="space-y-1.5 pl-1">
              {(block.items ?? []).map((item, j) => (
                <li
                  key={j}
                  className="flex items-start gap-2 text-[14px] leading-[1.7] text-gray-200/85"
                >
                  <span className="mt-[5px] w-1 h-1 rounded-full bg-blue-400/60 shrink-0" />
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        // Paragraph — render inline formatting
        return (
          <p
            key={i}
            className="text-[15px] leading-[1.8] text-gray-200/90 tracking-wide font-[450] break-words"
          >
            {renderInline(block.content)}
          </p>
        );
      })}
    </div>
  );
}
