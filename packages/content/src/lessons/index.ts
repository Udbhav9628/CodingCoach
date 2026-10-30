import type { Lesson, LessonSource } from './types';
import { consoleLogLessons } from './console-log';
import { letVsConstLessons } from './let-vs-const';
import { primitiveTypesLessons } from './primitive-types';
import { operatorLessons } from './operators';
import { onThePageLessons } from './on-the-page';

export type { Lesson, LessonSource } from './types';

// The earlier topics survive here as theory only. When a learner on the order
// page is missing an idea, the coach opens the lesson that teaches it, and
// they come straight back. Nothing in a lesson leads into an exercise.

function toLesson(source: LessonSource): Lesson {
  return {
    id: source.id,
    title: source.title,
    topicId: source.topicId,
    topicTitle: source.topicTitle,
    concepts: [
      ...new Set((source.theory.beats ?? []).flatMap((b) => (b.concept ? [b.concept] : []))),
    ],
    theory: source.theory,
    appProject: source.files ? { files: source.files } : undefined,
  };
}

/** Course order: the order these ideas were taught before the project. */
const LESSONS: Lesson[] = [
  ...consoleLogLessons,
  ...letVsConstLessons,
  ...primitiveTypesLessons,
  ...operatorLessons,
  ...onThePageLessons,
].map(toLesson);

/** Every lesson. They all come before the order page, the only exercise left. */
export function lessonsBefore(exerciseId: string): Lesson[] {
  const index = LESSONS.findIndex((lesson) => lesson.id === exerciseId);
  if (index === -1) return LESSONS;
  return LESSONS.slice(0, index);
}

/** One lesson by id. */
export function findLesson(id: string): Lesson | null {
  return LESSONS.find((lesson) => lesson.id === id) ?? null;
}
