import {
  findTopic,
  nextTopic,
  playableTopics,
  type ModuleTopic,
  type TourStep,
} from '@coding-coach/content';
import { numberLines } from './numberLines';

// Where the learner's task sits in the course, and the task itself, laid out from the lesson files, so the
// coach knows why they are doing it, what they have been taught, what it asks and where it leads. Everything
// lesson-specific comes from the lesson files; nothing here names a lesson.

const tourOf = (topic: ModuleTopic) => topic.exercises?.[0]?.appProject?.tour;

/** The coach's words when it set the task: the tour's brief step. */
function briefOf(topic: ModuleTopic): string | undefined {
  const tour = tourOf(topic);
  return tour?.steps.find((s) => s.id === tour.brief)?.voice;
}

/** The lines a lesson ended on: what to remember, as the learner last saw it. */
function recapOf(topic: ModuleTopic): string[] {
  return tourOf(topic)?.steps.findLast((s) => s.recap)?.recap ?? [];
}

/** One lesson's teaching: what it set out to teach, and the recap it ended on. */
function taughtIn(topic: ModuleTopic): string[] {
  const recap = recapOf(topic);
  return [
    ...topic.overview!.learn.map((l) => `- ${l}`),
    ...(recap.length ? ['The recap it ended on:', ...recap.map((l) => `- ${l}`)] : []),
  ];
}

/** One step of the lesson as the coach said it, with what the learner did when the step waited for them. */
function spoken(step: TourStep, n: number): string {
  const where = step.practice ? ' (on your practice page, not their file)' : '';
  const line = `${n}. "${step.voice}"${where}`;
  const did = step.await?.success.voice;
  return did ? `${line}\n   They did it themselves, and you said: "${did}"` : line;
}

/** "Where this fits", or an empty string for a topic the course doesn't list. */
function whereItFits(topicId: string): string {
  const at = playableTopics.findIndex((t) => t.id === topicId);
  const topic = playableTopics[at];
  const overview = topic?.overview;
  if (!topic || !overview) return '';

  const earlier = playableTopics.slice(0, at).filter((t) => t.overview);
  const brief = briefOf(topic);
  const next = nextTopic(topicId)?.overview;
  return [
    `THIS LESSON: Lesson ${at + 1}, ${topic.title}.`,
    `- Why they are doing it: ${overview.goal}`,
    `- The part of QuizMe it builds: ${overview.builds}`,
    `- How the lesson went before this task: ${overview.how}`,
    ...(brief
      ? [`- What you said while you showed them the task on the real screen: "${brief}"`]
      : []),
    ...(next ? [`- What the next lesson is for: ${next.goal}`] : []),
    '',
    'WHAT THEY HAVE BEEN TAUGHT SO FAR (the ideas and words they know; anything else is new to them):',
    ...earlier.flatMap((t) => [
      `Lesson ${playableTopics.indexOf(t) + 1}, ${t.title}:`,
      ...taughtIn(t),
    ]),
    `Lesson ${at + 1}, ${topic.title} (this one):`,
    ...taughtIn(topic),
    ...spokenLines(topic),
  ].join('\n');
}

/** Everything the coach said in this lesson, in order, so it can refer back to a moment the learner saw. */
function spokenLines(topic: ModuleTopic): string[] {
  const steps = tourOf(topic)?.steps ?? [];
  if (!steps.length) return [];
  return [
    '',
    'WHAT YOU SAID AND SHOWED IN THIS LESSON, in order, before the task (the tour; your own lines, as the learner heard them):',
    ...steps.map((s, i) => spoken(s, i + 1)),
  ];
}

/** The goal page's words, top to bottom, as the browser shows them. */
function wordsOf(target: string): string {
  return target
    .replace(/<(head|script|style)\b[\s\S]*?<\/\1>/gi, '')
    .split(/<\/(?:h[1-6]|p|li|label|button|div|textarea|section|header|footer|form)>|<br\s*\/?>/i)
    .map((chunk) =>
      chunk
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter(Boolean)
    .join('\n');
}

export interface Lesson {
  /** Everything about the lesson and the task, for the developer message. */
  text: string;
  /** The goal page's source, shown beside theirs for a "compare" point. */
  target: string;
}

/** The lesson and the task the coach is helping with, or null when the task has no review. */
export function lessonOf(topicId: string | undefined, taskId: string | undefined): Lesson | null {
  if (!topicId || !taskId) return null;
  const task = findTopic(topicId)?.exercises?.find((t) => t.id === taskId);
  const review = task?.appProject?.review;
  if (!task || !review) return null;

  const fits = whereItFits(topicId);
  const given = task.appProject!.files;
  const text = [
    ...(fits ? [fits, ''] : []),
    `TASK: ${task.task}`,
    '',
    'THE FILES THEY WERE GIVEN when the task began (what the lesson left in place; these lines are yours, not their work):',
    ...given.flatMap((f) => [`--- ${f.name} ---`, numberLines(f.content)]),
    '',
    'CHECKLIST (the grade):',
    ...review.checklist.map((c) => `- ${c}`),
    '',
    'THE GOAL PAGE (its source):',
    review.target,
    '',
    'WHAT THE GOAL PAGE SHOWS (quote these words exactly for "compare"):',
    wordsOf(review.target) || '(nothing)',
  ].join('\n');
  return { text, target: review.target };
}
