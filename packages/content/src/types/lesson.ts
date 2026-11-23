import type { TheorySection } from './exercise';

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
  id: string;
  title: string;
  topicId: string;
  topicTitle: string;
  /** What its beats teach, from their `concept` tags. */
  concepts: string[];
  theory: TheorySection;
  appProject?: { files: NonNullable<LessonSource['files']> };
}
