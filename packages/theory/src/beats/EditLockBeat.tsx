'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { EditLockBeat as EditLockBeatData } from '@coding-coach/content';
import { CoachSpeech, formatContent, useTypewriter } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

// They change the keyword. They do not fill in a blank.

interface Props {
  beat: EditLockBeatData;
  onEnterEditor: () => void;
}

export function EditLockBeat({ beat, onEnterEditor }: Props) {
  const [value, setValue] = useState(beat.before);
  const { displayed, done: introTyped } = useTypewriter(beat.prompt);

  const locked = value.trim().toLowerCase() === beat.after.toLowerCase();

  return (
    <div className="w-full max-w-md">
      {/* Coach speech */}
      <AnimatePresence mode="wait">
        <motion.div
          key={locked ? 'done' : 'prompt'}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          <CoachSpeech>
            <p className="text-[17px] text-white/90 leading-[1.7]">
              {!introTyped && !locked
                ? displayed
                : locked
                  ? formatContent(beat.ahaLine)
                  : formatContent(beat.prompt)}
            </p>
          </CoachSpeech>
        </motion.div>
      </AnimatePresence>

      {/* The editable line — only the keyword is editable */}
      {introTyped && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
          className={`mt-6 rounded-xl border-2 px-5 py-5 font-mono text-[15px] sm:text-[16px] flex items-center transition-colors duration-300 ${
            locked ? 'border-purple-400/50 bg-purple-500/[0.08]' : 'border-white/[0.12] bg-black/30'
          }`}
        >
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={(e) => e.target.select()}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoFocus
            disabled={locked}
            // content-box: the ch width is for the text alone — px-2 padding adds
            // outside it, so "const" is never clipped by its own padding.
            style={{ width: `${Math.max(value.length, 5) + 1}ch`, boxSizing: 'content-box' }}
            className={`text-center outline-none rounded-md px-2 py-1.5 mr-1 transition-colors ${
              locked
                ? 'bg-transparent text-purple-300'
                : 'bg-white/[0.08] border border-emerald-400/50 text-emerald-300 focus:border-emerald-300 focus:bg-white/[0.12]'
            }`}
          />
          <span className="text-white/80 whitespace-pre">{beat.codeAfter}</span>
          <AnimatePresence>
            {locked && (
              <motion.span
                initial={{ scale: 0.2, opacity: 0, rotate: -20 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 480, damping: 16 }}
                className="ml-auto text-xl"
              >
                🔒
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Hint, before they solve it */}
      {introTyped && !locked && (
        <p className="mt-3 text-center text-[13px] text-white/40">
          Change <code className="px-1 rounded bg-white/10 text-emerald-300">{beat.before}</code> to{' '}
          <code className="px-1 rounded bg-white/10 text-emerald-300">{beat.after}</code>.
        </p>
      )}

      {/* Locked badge + CTA */}
      {locked && (
        <>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 20, delay: 0.1 }}
            className="mt-4 flex items-center justify-center gap-2 text-[14px] font-semibold text-purple-300"
          >
            🔒 {beat.lockedLabel}
          </motion.div>

          {/* The 5-second recap — two boxes that prime the brain before code */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4, ease: EASE }}
            className="mt-6 grid grid-cols-2 gap-3"
          >
            <div className="rounded-xl border border-purple-400/30 bg-purple-500/[0.05] px-4 py-4 flex flex-col items-center gap-1.5 text-center">
              <span className="text-xl">🔒</span>
              <span className="font-mono text-[13px] font-semibold text-purple-300">const</span>
              <span className="text-[12px] text-white/55 leading-snug">{beat.recap.constLine}</span>
            </div>
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/[0.05] px-4 py-4 flex flex-col items-center gap-1.5 text-center">
              <span className="text-xl">📦</span>
              <span className="font-mono text-[13px] font-semibold text-emerald-300">let</span>
              <span className="text-[12px] text-white/55 leading-snug">{beat.recap.letLine}</span>
            </div>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="mt-4 text-center text-[13px] text-white/55 leading-relaxed"
          >
            {formatContent(beat.recap.tie)}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75, duration: 0.3 }}
            className="mt-8"
          >
            <Button variant="primary-glass" size="cta" onClick={onEnterEditor}>
              {beat.cta}
              <NavArrow />
            </Button>
          </motion.div>
        </>
      )}
    </div>
  );
}
