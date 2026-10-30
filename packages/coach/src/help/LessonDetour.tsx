'use client';

import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import type { Lesson } from '@coding-coach/content';
import { TheoryFlow } from '@coding-coach/theory';

// The short lesson the coach sent them to, over the project. The project stays
// mounted underneath, untouched: when the lesson ends, or they leave it early,
// they are back at the exact spot, with their code, their page and the
// conversation as they left them. Portalled to the body so no transformed
// ancestor can trap the overlay inside the workspace.

interface Props {
  lesson: Lesson;
  /** `finished`: they reached the end, rather than leaving early. */
  onReturn: (finished: boolean) => void;
}

export function LessonDetour({ lesson, onReturn }: Props) {
  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[80] flex flex-col bg-background"
    >
      <div className="h-10 shrink-0 flex items-center justify-between gap-4 px-4 border-b border-border bg-primary/10">
        <p className="text-[12.5px] text-text-high truncate">
          A short lesson, then straight back to your project. Your code stays exactly as it is.
        </p>
        <button
          type="button"
          onClick={() => onReturn(false)}
          className="shrink-0 rounded-lg border border-border px-3 py-1 text-[12.5px] text-text-high hover:bg-white/[0.06]"
        >
          Back to my project
        </button>
      </div>
      <div className="flex-1 min-h-0">
        <TheoryFlow
          theory={lesson.theory}
          topicTitle={lesson.title}
          topicId={lesson.topicId}
          appProject={lesson.appProject}
          onComplete={() => onReturn(true)}
          onBack={() => onReturn(false)}
        />
      </div>
    </motion.div>,
    document.body,
  );
}
