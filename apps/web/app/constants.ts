import { SITE_NAME } from '@coding-coach/content/constants';

export const DESKTOP_MIN_WIDTH = 1024;

/** The site's title in the browser tab, search results and link previews. Written for a beginner who
 *  sees the link in a class group: who it is for and the fear it answers. The hero headline is its own. */
export const SITE_TITLE = `${SITE_NAME}: Learn to code from zero, without getting stuck`;

/** The site's description in search results and link previews. */
export const SITE_DESCRIPTION =
  'Start from your first line of HTML and build a real app your friends can use. When something breaks, your coach shows you where.';

/** A lesson's two parts in the lesson menu and the breadcrumb: the coach's walkthrough, then the learner's build. */
export const LESSON_PART_LABELS = { tour: 'Intro', task: 'Task' } as const;

/** `?part=tour` or `?part=task` on the learn page: the part of a lesson the lesson menu picked. */
export const PART_PARAM = 'part';

/** The Google OAuth web client ID, the same one the Supabase Google provider lists. One Tap needs it in the browser. */
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '';

/** Google Identity Services, which draws One Tap and the Google button. */
export const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client';

/** The Google button's width in the sign-in card: the card's width less its padding. */
export const GOOGLE_BUTTON_WIDTH = 320;

/** PostHog's recorder, copied into public/ by scripts/copy-posthog-recorder.mjs, run inside each preview frame. */
export const PREVIEW_RECORDER_PATH = '/posthog/recorder.js';

/** The course intro (the finished QuizMe app, before Lesson 1) in the lesson menu and the breadcrumb. */
export const COURSE_INTRO_LABEL = 'Course intro';
