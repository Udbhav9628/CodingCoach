'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { BeatMirror } from '@coding-coach/content';
import { buildSrcDoc, type PreviewFile } from '@coding-coach/sandbox';

// The exercise's own files. Read-only: a click would let the app's handlers repaint over the scene the beat is scripting. Remounted per beat, so going back never leaves a later beat's state behind. The last height is passed back in so the column doesn't jump while the new document loads.

interface Props {
  files: PreviewFile[];
  mirror: BeatMirror;
  reached: string[]; // milestones the beat has emitted, in order ("start" is implied)
  initialHeight?: number;
  onHeight?: (h: number) => void;
}

export function TheoryAppMirror({ files, mirror, reached, initialHeight = 420, onHeight }: Props) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [srcDoc] = useState(() => buildSrcDoc(files));
  const [height, setHeight] = useState(initialHeight);
  const [ready, setReady] = useState(false);
  const flashed = useRef<Set<string>>(new Set());

  const post = (msg: Record<string, unknown>) =>
    frameRef.current?.contentWindow?.postMessage({ __coachCmd: true, ...msg }, '*');

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frameRef.current?.contentWindow) return;
      const d = e.data;
      if (!d || !d.__coach) return;
      if (d.type === 'size' && typeof d.height === 'number') {
        const h = Math.min(1000, Math.max(200, d.height));
        setHeight(h);
        onHeight?.(h);
      }
      if (d.type === 'ready') setReady(true);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onHeight]);

  // Replay every entry reached so far, in authored order, on top of the fresh
  // app. Flashes fire once per milestone — a replay shouldn't re-pulse history.
  useEffect(() => {
    if (!ready) return;
    const hit = new Set(['start', ...reached]);
    let point: string | undefined;
    for (const entry of mirror.at) {
      if (!hit.has(entry.when)) continue;
      if (entry.set?.length) post({ type: 'set', changes: entry.set });
      if (entry.point !== undefined) point = entry.point;
      if (entry.flash?.length && !flashed.current.has(entry.when)) {
        flashed.current.add(entry.when);
        post({ type: 'flash', selectors: entry.flash });
      }
    }
    post({ type: 'point', selector: point, finger: false });
  }, [ready, reached, mirror]);

  // The line in focus: the latest reached entry that names one.
  const hit = new Set(['start', ...reached]);
  let focus: { line: string; expr?: string } | undefined;
  for (const entry of mirror.at) if (hit.has(entry.when) && entry.code) focus = entry.code;
  // Only beats that are about a line of the file get the file. A beat that never
  // names a line (an illustration, not code) shows just the app, as it always did.
  const script = mirror.at.some((e) => e.code)
    ? files.find((f) => f.language === 'javascript')
    : undefined;

  return (
    <div className="w-full">
      {script && <CodeExcerpt name={script.name} code={script.content} focus={focus} />}

      <div className="px-1 mb-2 mt-5 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-widest text-text-low">
          The real app
        </span>
        <span className="text-[11px] text-text-low/70">what you&apos;ll work on next</span>
      </div>
      <div className="rounded-xl overflow-hidden border border-border bg-surface-sunken">
        <iframe
          ref={frameRef}
          srcDoc={srcDoc}
          title="The exercise app"
          sandbox="allow-scripts"
          style={{ height, pointerEvents: 'none' }}
          className="w-full border-0 block transition-[height] duration-200"
        />
      </div>
    </div>
  );
}

// The whole file stays mounted and scrolls to the line. A fresh excerpt each step made three lines of one file read as three files.
const WINDOW = 8;
const LINE_H = 21; // px — must match the line rows below, or the scroll misses
// About what fits in the 400px column at this size. A focused line whose boxed
// expression would fall past it is shown from a little before the expression,
// with a leading "…" — the box is the point, and it must never be clipped away.
const VISIBLE_CHARS = 50;

function fitFocused(text: string, expr?: string): string {
  if (!expr || text.length <= VISIBLE_CHARS) return text;
  const i = text.indexOf(expr);
  if (i < 0 || i + expr.length <= VISIBLE_CHARS) return text;
  const from = Math.max(0, Math.min(i - 14, text.length - VISIBLE_CHARS + 1));
  return '…' + text.slice(from).trimStart();
}

function CodeExcerpt({
  name,
  code,
  focus,
}: {
  name: string;
  code: string;
  focus?: { line: string; expr?: string };
}) {
  const lines = code.split('\n');
  const at = focus ? lines.findIndex((l) => l.includes(focus.line)) : -1;
  const rows = Math.min(WINDOW, lines.length);
  const start = at >= 0 ? Math.max(0, Math.min(at - 3, lines.length - rows)) : 0;

  return (
    <div>
      <div className="px-1 mb-2 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-widest text-text-low">
          {name}
        </span>
        {at >= 0 && <span className="text-[11px] font-mono text-text-low/70">line {at + 1}</span>}
      </div>
      <div
        className="rounded-xl border border-border bg-[#0D1117] py-2 overflow-hidden"
        style={{ height: rows * LINE_H + 16 }}
      >
        <motion.div
          initial={false}
          animate={{ y: -start * LINE_H }}
          transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {lines.map((text, n) => {
            const isFocus = n === at;
            return (
              <div
                key={n}
                style={{ height: LINE_H }}
                className={`flex items-center gap-3 px-3 font-mono text-[12px] whitespace-pre ${
                  isFocus ? 'code-point-line text-[#E6EDF3]' : 'text-[#E6EDF3]/30'
                }`}
              >
                <span className="w-5 shrink-0 text-right text-[#8B949E]/60 select-none">
                  {n + 1}
                </span>
                <span className="min-w-0 overflow-hidden text-ellipsis">
                  {isFocus && focus?.expr ? (
                    <Boxed text={fitFocused(text, focus.expr)} expr={focus.expr} />
                  ) : (
                    text
                  )}
                </span>
              </div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}

// The expression the beat is working, boxed the way the beat's own window is.
function Boxed({ text, expr }: { text: string; expr: string }) {
  const i = text.indexOf(expr);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <motion.span
        layout
        className="rounded-[5px] border-2 border-primary/60 bg-primary/[0.08] px-0.5"
      >
        {expr}
      </motion.span>
      {text.slice(i + expr.length)}
    </>
  );
}
