'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Markdown is stripped while typing, then applied once the line is done, so partial `**` markers never show. A new line resets `done` during render: an effect would leave one frame where the previous line still looked finished.

function stripMd(s: string) {
  return s
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1');
}

function useTypewriter(text: string, speed = 40, onFinished?: () => void) {
  const plain = stripMd(text);
  const onFinishedRef = useRef(onFinished);
  useEffect(() => {
    onFinishedRef.current = onFinished;
  }, [onFinished]);
  const [state, setState] = useState({ text: plain, displayed: '', done: plain === '' });

  // Reset synchronously when the target text changes (render-phase state
  // adjustment). This guarantees `done` is false on the FIRST render of a new
  // line — so consumers gating reveals on `done` never read a stale `true`
  // carried over from the previous line.
  if (state.text !== plain) {
    setState({ text: plain, displayed: '', done: plain === '' });
  }

  useEffect(() => {
    if (!plain) return;
    let i = 0;
    const id = setInterval(() => {
      i++;
      const finished = i >= plain.length;
      setState({ text: plain, displayed: plain.slice(0, i), done: finished });
      if (finished) {
        clearInterval(id);
        onFinishedRef.current?.();
      }
    }, speed);
    return () => clearInterval(id);
  }, [plain, speed]);

  return { displayed: state.displayed, done: state.done };
}

// The standard "coach speaks, then the rest of the screen appears" sequencing.
// `revealed` stays true once typed, so later text never re-hides gated content. '' means nothing to
// type and reveals at once; null means not ready yet. Passing '' for "not ready" reveals too early.
export function useRevealAfterTyping(text: string | null | undefined, speed = 40) {
  const ready = text != null;
  const [latched, setLatched] = useState(false);
  const onFinished = useCallback(() => setLatched(true), []);
  const { displayed, done: typedDone } = useTypewriter(ready ? text : '', speed, onFinished);
  const done = ready && typedDone;
  const revealed = latched || done;
  return { displayed, done, revealed };
}

/** Coach text with `code`, **bold** and *italic*. It takes its colour from where it sits, so it reads on the light coach panel and the dark editor alike. */
export function formatContent(text: string) {
  const parts = text.split(/`([^`]+)`/g);
  return parts.map((part, index) => {
    if (index % 2 === 1) {
      return (
        <code
          key={index}
          className="rounded-input bg-current/10 px-1.5 py-0.5 font-mono text-[0.9em] [overflow-wrap:anywhere] [box-decoration-break:clone]"
        >
          {part}
        </code>
      );
    }
    const boldParts = part.split(/\*\*([^*]+)\*\*/g);
    const processItalic = (textStr: string, baseKey: string | number) => {
      const italicParts = textStr.split(/\*([^*]+)\*/g);
      if (italicParts.length === 1) return <span key={baseKey}>{textStr}</span>;
      return (
        <span key={baseKey}>
          {italicParts.map((iPart, iIndex) =>
            iIndex % 2 === 1 ? (
              <em key={iIndex} className="italic">
                {iPart}
              </em>
            ) : (
              <span key={iIndex}>{iPart}</span>
            ),
          )}
        </span>
      );
    };
    if (boldParts.length === 1) return processItalic(part, index);
    return (
      <span key={index}>
        {boldParts.map((bPart, bIndex) =>
          bIndex % 2 === 1 ? (
            <strong key={bIndex} className="font-bold">
              {bPart}
            </strong>
          ) : (
            processItalic(bPart, `${index}-${bIndex}`)
          ),
        )}
      </span>
    );
  });
}
