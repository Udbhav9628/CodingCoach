import type { ReactNode } from 'react';
import { QUIZME_DOMAIN, QUIZME_NAME } from '@coding-coach/content';
import { CoachIcon, PlayIcon } from '@coding-coach/ui';
import { FILE_LINES, type FileName } from './heroWalkthrough';
import { TOKEN_CLASS, tokenize } from './highlight';

/** The window's drawn height. The hero scales it, so everything inside is laid out at this size. */
export const WINDOW_H = 540;

const LINE_H = 19;
const LINES_ABOVE = 5; // context kept above the line the coach is talking about
const FILES: FileName[] = ['index.html', 'styles.css', 'script.js'];
const FILE_MARK: Record<FileName, [string, string]> = {
  'index.html': ['<>', 'text-code-number'],
  'styles.css': ['#', 'text-code-function'],
  'script.js': ['JS', 'text-code-class'],
};

function TrafficLights() {
  return (
    <span className="flex gap-2" aria-hidden>
      <span className="size-3 rounded-full bg-danger" />
      <span className="size-3 rounded-full bg-butter" />
      <span className="size-3 rounded-full bg-success" />
    </span>
  );
}

function TitleBar({ file }: { file: FileName }) {
  return (
    <div className="relative flex h-10 shrink-0 items-center border-b border-code-line px-4">
      <TrafficLights />
      <span
        className="absolute inset-x-0 text-center text-caption text-code-text-muted"
        aria-hidden
      >
        <span className="font-medium text-code-text">{QUIZME_NAME}</span> · {file}
      </span>
      <span className="relative ml-auto flex items-center gap-1.5 rounded-full border border-code-line bg-code-hover px-3 py-1 text-caption text-code-text">
        <CoachIcon className="size-3.5" />
        Ask your coach
      </span>
    </div>
  );
}

function BrowserChrome() {
  return (
    <div className="flex h-7 shrink-0 items-center gap-2 border-b border-line bg-subtle px-2.5">
      <span className="flex gap-1" aria-hidden>
        <span className="size-2 rounded-full bg-line" />
        <span className="size-2 rounded-full bg-line" />
        <span className="size-2 rounded-full bg-line" />
      </span>
      <span className="h-4 flex-1 rounded-full bg-paper px-2 font-mono text-[9.5px] leading-4 text-muted">
        {QUIZME_DOMAIN}
      </span>
    </div>
  );
}

function CodePane({
  file,
  line,
  caption,
}: {
  file: FileName;
  line: number | null;
  caption: string | null;
}) {
  const lines = FILE_LINES[file];
  const first = line === null ? 0 : Math.max(0, line - LINES_ABOVE);
  return (
    <div className="flex w-[40%] shrink-0 flex-col">
      <div className="flex h-9 shrink-0 items-end gap-1 border-b border-code-line px-2">
        {FILES.map((name) => (
          <span
            key={name}
            className={`flex h-8 items-center gap-1.5 rounded-t-md px-3 text-micro ${
              name === file
                ? 'border-b-2 border-progress bg-code-hover text-code-text'
                : 'text-code-text-muted'
            }`}
          >
            <span className={`font-mono text-[9.5px] font-bold ${FILE_MARK[name][1]}`}>
              {FILE_MARK[name][0]}
            </span>
            {name}
          </span>
        ))}
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden pt-2" aria-hidden>
        <div
          className="font-mono text-micro transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateY(${-first * LINE_H}px)` }}
        >
          {lines.map((text, i) => (
            <div
              key={`${file}-${i}`}
              className={`flex whitespace-pre border-l-2 transition-colors duration-500 ${
                i === line ? 'border-butter bg-code-hover' : 'border-transparent'
              }`}
              style={{ height: LINE_H, lineHeight: `${LINE_H}px` }}
            >
              <span className="w-9 shrink-0 pr-3 text-right text-code-comment">{i + 1}</span>
              <span className="overflow-hidden">
                {tokenize(text).map((token, k) => (
                  <span key={k} className={TOKEN_CLASS[token.kind]}>
                    {token.text}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex shrink-0 items-end gap-3 border-t border-code-line p-3">
        <div className="min-h-[52px] flex-1" aria-live="polite">
          {caption && (
            <p
              key={caption}
              className="flex animate-[caption-in_0.3s_ease-out] gap-2 text-caption text-code-text"
            >
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-butter/25 text-butter">
                <CoachIcon className="size-3" />
              </span>
              {caption}
            </p>
          )}
        </div>
        <span className="flex h-8 shrink-0 items-center gap-1.5 rounded-input bg-success px-3.5 text-caption font-medium text-paper">
          <PlayIcon className="size-3" />
          Run
        </span>
      </div>
    </div>
  );
}

function PreviewPane({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col border-l border-code-line">
      <div className="flex h-9 shrink-0 items-center px-3 text-micro text-code-text-muted">
        Preview
      </div>
      <div className="flex min-h-0 flex-1 flex-col px-2.5 pb-2.5">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-card">
          <BrowserChrome />
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * The editor as a learner sees it: QuizMe's real files on the left, the real app running in
 * the preview on the right. `line` marks the line the coach is talking about, and the code
 * scrolls to it.
 */
export function EditorWindow({
  file,
  line,
  caption,
  preview,
}: {
  file: FileName;
  line: number | null;
  caption: string | null;
  preview: ReactNode;
}) {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-panel border border-code-line bg-code-bg"
      style={{ height: WINDOW_H }}
    >
      <TitleBar file={file} />
      <div className="flex min-h-0 flex-1">
        <CodePane file={file} line={line} caption={caption} />
        <PreviewPane>{preview}</PreviewPane>
      </div>
    </div>
  );
}

/** A phone has no room for code: just the preview, in the same window. */
export function PreviewWindow({ preview }: { preview: ReactNode }) {
  return (
    <div className="flex h-[520px] flex-col overflow-hidden rounded-panel border border-code-line bg-code-bg shadow-panel">
      <div className="flex h-10 shrink-0 items-center gap-3 border-b border-code-line px-4">
        <TrafficLights />
        <span className="text-caption text-code-text-muted">
          <span className="font-medium text-code-text">{QUIZME_NAME}</span> · Preview
        </span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col p-2.5">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-card">
          <BrowserChrome />
          {preview}
        </div>
      </div>
    </div>
  );
}
