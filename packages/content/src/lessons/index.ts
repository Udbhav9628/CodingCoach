import type { Lesson, LessonSource } from './types';
import { consoleLogLessons } from './console-log';
import { letVsConstLessons } from './let-vs-const';
import { primitiveTypesLessons } from './primitive-types';
import { operatorLessons } from './operators';
import { onThePageLessons } from './on-the-page';

export type { Lesson, LessonSource } from './types';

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

// Course order.
const LESSONS: Lesson[] = [
  ...consoleLogLessons,
  ...letVsConstLessons,
  ...primitiveTypesLessons,
  ...operatorLessons,
  ...onThePageLessons,
].map(toLesson);

export function allLessons(): Lesson[] {
  return LESSONS;
}

export function findLesson(id: string): Lesson | null {
  return LESSONS.find((lesson) => lesson.id === id) ?? null;
}
