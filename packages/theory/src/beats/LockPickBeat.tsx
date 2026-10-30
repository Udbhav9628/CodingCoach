'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import type { LockPickBeat as LockPickBeatData } from '@coding-coach/content';
import { CoachSpeech, formatContent, useTypewriter } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

// A drag, not a tapped choice. The wrong box bounces the lock back.

interface Props {
  beat: LockPickBeatData;
  onContinue: () => void;
}

export function LockPickBeat({ beat, onContinue }: Props) {
  const boxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [lockedIndex, setLockedIndex] = useState<number | null>(null);
  const [nudge, setNudge] = useState(false);

  const { displayed, done: introTyped } = useTypewriter(beat.prompt);
  const solved = lockedIndex !== null;
  const allowTap = beat.allowTap ?? true;

  // The single decision point — used by both a drag-drop and a tap.
  function pick(index: number) {
    if (solved || index < 0) return;
    if (beat.boxes[index].lockable) {
      setLockedIndex(index);
      setNudge(false);
    } else {
      setNudge(true);
    }
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (solved) return;
    const { x, y } = info.point;
    const hitIndex = boxRefs.current.findIndex((el) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    });
    if (hitIndex >= 0) pick(hitIndex); // wrong box bounces back via dragSnapToOrigin
  }

  const coachLine = solved ? beat.success : nudge ? beat.wrongFeedback : beat.prompt;

  return (
    <div className="w-full max-w-md">
      {/* Coach speech */}
      <AnimatePresence mode="wait">
        <motion.div
          key={coachLine}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          <CoachSpeech>
            <p className="text-[17px] text-white/90 leading-[1.7]">
              {!introTyped && !solved && !nudge ? displayed : formatContent(coachLine)}
            </p>
          </CoachSpeech>
        </motion.div>
      </AnimatePresence>

      {/* The boxes */}
      {introTyped && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="mt-6 grid grid-cols-2 gap-3"
        >
          {beat.boxes.map((box, i) => {
            const isLocked = lockedIndex === i;
            return (
              <motion.div
                key={box.label}
                ref={(el) => {
                  boxRefs.current[i] = el;
                }}
                onClick={() => {
                  if (allowTap) pick(i);
                }}
                animate={isLocked ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                transition={{ duration: 0.4 }}
                className={`relative rounded-2xl border-2 px-4 py-7 flex flex-col items-center gap-2 transition-colors duration-300 ${
                  isLocked
                    ? 'border-purple-400/60 bg-purple-500/[0.1]'
                    : 'border-dashed border-white/[0.15] bg-white/[0.02]'
                } ${allowTap && !solved ? 'cursor-pointer hover:border-white/30' : ''}`}
              >
                <span className="font-mono text-[14px] text-white/80">{box.label}</span>
                <AnimatePresence>
                  {isLocked && (
                    <motion.span
                      initial={{ scale: 0.2, opacity: 0, rotate: -20 }}
                      animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 480, damping: 16 }}
                      className="text-3xl"
                    >
                      🔒
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Completion burst — a quick LOCKED ✓ flash on the right box */}
                <AnimatePresence>
                  {isLocked && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: 0.2, type: 'spring', stiffness: 460, damping: 20 }}
                      className="absolute -bottom-2 px-2 py-0.5 rounded-full bg-purple-500/30 border border-purple-400/50 text-[10px] font-bold uppercase tracking-wider text-purple-200"
                    >
                      Locked ✓
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* The draggable lock */}
      {introTyped && !solved && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="mt-7 flex flex-col items-center gap-2"
        >
          <motion.div
            drag
            dragSnapToOrigin
            onDragStart={() => setNudge(false)}
            onDragEnd={handleDragEnd}
            whileDrag={{ scale: 1.2, cursor: 'grabbing' }}
            className="w-16 h-16 rounded-2xl bg-purple-500/15 border border-purple-400/40 flex items-center justify-center text-3xl cursor-grab touch-none select-none shadow-lg"
          >
            🔒
          </motion.div>
          <span className="text-[12px] text-white/35">Drag the lock onto a box</span>
        </motion.div>
      )}

      {/* Continue */}
      {solved && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}
          className="mt-8"
        >
          <Button variant="primary-glass" size="cta" onClick={onContinue}>
            Continue
            <NavArrow />
          </Button>
        </motion.div>
      )}
    </div>
  );
}
