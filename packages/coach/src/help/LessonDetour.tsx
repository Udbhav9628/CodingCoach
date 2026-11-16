'use client';

import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import type { Lesson } from '@coding-coach/content';
import { TheoryFlow } from '@coding-coach/theory';
import { Button } from '@coding-coach/ui';

// The project stays mounted underneath, so they return to the exact spot. Portalled to the body so
// no transformed ancestor can trap the overlay inside the workspace.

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
      <div className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-line bg-coach-pale px-4">
        <p className="truncate text-small text-ink">
          A short lesson, then straight back to your project. Your code stays exactly as it is.
        </p>
        <Button variant="secondary" size="sm" onClick={() => onReturn(false)}>
          Back to my project
        </Button>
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
