import { SITE_NAME } from '@coding-coach/content/constants';
import { HERO } from './_landing/landingCopy';

export const DESKTOP_MIN_WIDTH = 1024;

const { headline } = HERO;

/** The site's title in the browser tab, search results and link previews: the landing headline. */
export const SITE_TITLE = `${SITE_NAME}: ${headline.charAt(0).toLowerCase()}${headline.slice(1)}`;

/** The site's description in search results and link previews. */
export const SITE_DESCRIPTION =
  "Learn HTML, CSS and JavaScript, then build and deploy real full-stack projects. You'll have the skills to pass interviews, read and fix AI-written code, and work on a real team. Your coach guides you and never writes the code for you.";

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
