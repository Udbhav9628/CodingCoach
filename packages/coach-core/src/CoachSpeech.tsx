'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CoachAvatar } from './CoachAvatar';
import { EASE } from '@coding-coach/ui';

// Markdown is stripped while typing, then applied once the line is done, so partial `**` markers never show. A new line resets `done` during render: an effect would leave one frame where the previous line still looked finished.

function stripMd(s: string) {
  return s
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1');
}

export function useTypewriter(text: string, speed = 40, onFinished?: () => void) {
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

// The standard "coach speaks, then the rest of the beat appears" sequencing.
// `revealed` flips true once `text` finishes typing and stays true — later
// text changes (e.g. a beat that re-types a new coach line per phase) restart
// the typewriter but never re-hide content already gated on `revealed`.
//
// Two distinct inputs, do not confuse them:
//   - '' (empty string)  = there is genuinely nothing to type (an optional
//                          field that wasn't authored) — reveals immediately.
//   - null / undefined   = not ready YET — a gate (e.g. `condition ? text :
//                          null`) that will later flip to the real string.
//                          Stays unrevealed until that happens. Passing ''
//                          here instead of null is the classic bug: '' makes
//                          the typewriter trivially "done" on the very first
//                          render, so anything gated on `.revealed` (a
//                          Continue button, a next section) shows up
//                          immediately — before the condition is even true.
export function useRevealAfterTyping(text: string | null | undefined, speed = 40) {
  const ready = text != null;
  const [latched, setLatched] = useState(false);
  const onFinished = useCallback(() => setLatched(true), []);
  const { displayed, done: typedDone } = useTypewriter(ready ? text : '', speed, onFinished);
  const done = ready && typedDone;
  const revealed = latched || done;
  return { displayed, done, revealed };
}

export function formatContent(text: string) {
  const parts = text.split(/`([^`]+)`/g);
  return parts.map((part, index) => {
    if (index % 2 === 1) {
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 rounded-md bg-white/10 text-emerald-300 font-mono text-[0.9em] [overflow-wrap:anywhere] [box-decoration-break:clone]"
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
              <em key={iIndex} className="italic text-white/90">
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
            <strong key={bIndex} className="font-bold text-white">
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

export function CoachSpeech({
  children,
  animate = true,
  hero = false,
}: {
  children: React.ReactNode;
  animate?: boolean;
  // True while this line is the ONLY thing on screen — renders larger, then
  // smoothly scales down to normal the moment secondary content reveals
  // alongside it. Pass `!revealed` from useRevealAfterTyping (or equivalent).
  hero?: boolean;
}) {
  return (
    <motion.div
      className="flex gap-5 items-start"
      initial={animate ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0, scale: hero ? 1.16 : 1 }}
      transition={{ duration: 0.45, ease: EASE }}
      style={{ transformOrigin: 'top center' }}
    >
      <CoachAvatar size={56} />
      <div className="flex-1 rounded-2xl rounded-tl-sm bg-white/[0.04] border border-white/[0.09] px-6 py-5">
        {children}
      </div>
    </motion.div>
  );
}
