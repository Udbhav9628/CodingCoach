import type { ReactNode } from 'react';
import { CoachIcon, PlayIcon } from '@coding-coach/ui';
import { FILE_LINES, type FileName } from './heroTour';
import { TOKEN_CLASS, tokenize } from './highlight';

/** The window's drawn height. The hero scales it, so everything inside is laid out at this size. */
export const WINDOW_H = 540;

const LINE_H = 19;
const LINES_ABOVE = 5; // context kept above the line the coach is talking about
const FILES: FileName[] = ['index.html', 'styles.css', 'script.js'];
const FILE_MARK: Record<FileName, [string, string]> = {
  'index.html': ['<>', 'text-orange-400'],
  'styles.css': ['#', 'text-sky-400'],
  'script.js': ['JS', 'text-yellow-300'],
};

function TrafficLights() {
  return (
    <span className="flex gap-2" aria-hidden>
      <span className="size-3 rounded-full bg-red-400" />
      <span className="size-3 rounded-full bg-amber-400" />
      <span className="size-3 rounded-full bg-green-500" />
    </span>
  );
}

function TitleBar({ file }: { file: FileName }) {
  return (
    <div className="relative flex h-10 shrink-0 items-center border-b border-white/10 px-4">
      <TrafficLights />
      <span className="absolute inset-x-0 text-center text-[12px] text-text-low" aria-hidden>
        <span className="font-medium text-text-high">Ledgerline</span> · {file}
      </span>
      <span className="relative ml-auto flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12px] text-text-high">
        <CoachIcon className="size-3.5" />
        Ask your coach
      </span>
    </div>
  );
}

function BrowserChrome() {
  return (
    <div className="flex h-7 shrink-0 items-center gap-2 border-b border-zinc-200 bg-zinc-100 px-2.5">
      <span className="flex gap-1" aria-hidden>
        <span className="size-2 rounded-full bg-zinc-300" />
        <span className="size-2 rounded-full bg-zinc-300" />
        <span className="size-2 rounded-full bg-zinc-300" />
      </span>
      <span className="h-4 flex-1 rounded-full bg-white px-2 font-site-mono text-[9.5px] leading-4 text-zinc-500">
        ledgerline.app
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
      <div className="flex h-9 shrink-0 items-end gap-1 border-b border-white/10 px-2">
        {FILES.map((name) => (
          <span
            key={name}
            className={`flex h-8 items-center gap-1.5 rounded-t-md px-3 text-[11.5px] ${
              name === file
                ? 'border-b-2 border-site-accent bg-white/[0.06] text-text-high'
                : 'text-text-low'
            }`}
          >
            <span className={`font-site-mono text-[9.5px] font-bold ${FILE_MARK[name][1]}`}>
              {FILE_MARK[name][0]}
            </span>
            {name}
          </span>
        ))}
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden pt-2" aria-hidden>
        <div
          className="font-site-mono text-[11.5px] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateY(${-first * LINE_H}px)` }}
        >
          {lines.map((text, i) => (
            <div
              key={`${file}-${i}`}
              className={`flex whitespace-pre border-l-2 transition-colors duration-500 ${
                i === line ? 'border-site-highlight bg-white/[0.07]' : 'border-transparent'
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

      <div className="flex shrink-0 items-end gap-3 border-t border-white/10 p-3">
        <div className="min-h-[52px] flex-1" aria-live="polite">
          {caption && (
            <p
              key={caption}
              className="flex animate-[caption-in_0.3s_ease-out] gap-2 text-[12.5px] leading-[1.45] text-text-high"
            >
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-site-coach/25 text-site-coach">
                <CoachIcon className="size-3" />
              </span>
              {caption}
            </p>
          )}
        </div>
        <span className="flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-site-success px-3.5 text-[12.5px] font-medium text-white">
          <PlayIcon className="size-3" />
          Run
        </span>
      </div>
    </div>
  );
}

function PreviewPane({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col border-l border-white/10">
      <div className="flex h-9 shrink-0 items-center px-3 text-[11.5px] text-text-low">Preview</div>
      <div className="flex min-h-0 flex-1 flex-col px-2.5 pb-2.5">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg">
          <BrowserChrome />
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * The editor as a learner sees it: Ledgerline's real files on the left, the real app running in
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
      className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-code-bg"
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
    <div className="flex h-[520px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-code-bg shadow-[0_24px_60px_-24px_rgba(40,25,10,0.45)]">
      <div className="flex h-10 shrink-0 items-center gap-3 border-b border-white/10 px-4">
        <TrafficLights />
        <span className="text-[12px] text-text-low">
          <span className="font-medium text-text-high">Ledgerline</span> · Preview
        </span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col p-2.5">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg">
          <BrowserChrome />
          {preview}
        </div>
      </div>
    </div>
  );
}
