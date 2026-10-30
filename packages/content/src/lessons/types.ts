import type { TheorySection } from '../types';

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
