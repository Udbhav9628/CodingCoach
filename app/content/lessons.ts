import type { TheorySection } from './types';
import { consoleLogLessons } from './console-log';
import { letVsConstLessons } from './let-vs-const';
import { primitiveTypesLessons } from './primitive-types';
import { operatorLessons } from './operators';
import { onThePageLessons } from './on-the-page';

// The earlier topics survive here as theory only. When a learner on the order
// page is missing an idea, the coach opens the lesson that teaches it, and
// they come straight back. Nothing in a lesson leads into an exercise.

export interface LessonSource {
  id: string;
  title: string;
  topicId: string;
  topicTitle: string;
  theory: TheorySection;
  /** The real page a beat mirrors, when the lesson is about that page. */
  files?: {
    name: string;
    language: 'html' | 'css' | 'javascript';
    content: string;
    readOnly?: boolean;
  }[];
}

export interface Lesson {
  /** The lesson id (the exercise it used to belong to). */
  id: string;
  title: string;
  topicId: string;
  topicTitle: string;
  /** What its beats teach, from their `concept` tags. */
  concepts: string[];
  theory: TheorySection;
  /** Files a mirrored beat shows beside itself. */
  appProject?: { files: NonNullable<LessonSource['files']> };
}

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
