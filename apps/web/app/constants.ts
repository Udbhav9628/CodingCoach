import { SITE_NAME } from '@coding-coach/content/constants';
import { HERO } from './_landing/landingCopy';

export const DESKTOP_MIN_WIDTH = 1024;

const { start, highlight } = HERO.headline;

/** The site's title in the browser tab, search results and link previews: the landing headline's first part. */
export const SITE_TITLE = `${SITE_NAME}: ${start.charAt(0).toLowerCase()}${start.slice(1)} ${highlight}`;

/** The site's description in search results and link previews. */
export const SITE_DESCRIPTION =
  "Learn HTML, CSS and JavaScript, then build and deploy real full-stack projects. You'll have the skills to pass interviews, read and fix AI-written code, and work on a real team. Your coach guides you and never writes the code for you.";
