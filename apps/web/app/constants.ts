import { SITE_NAME } from '@coding-coach/content/constants';

export const DESKTOP_MIN_WIDTH = 1024;

/** The landing page's headline, in the pieces the hero draws differently: `highlight` is marked, and the
 *  page title is `start` and `highlight`. Change the words here and the hero and the title change together. */
export const HEADLINE = {
  start: 'Become a full-stack developer who',
  highlight: 'builds with AI',
  end: 'not one who copies from it.',
};

/** The site's title in the browser tab, search results and link previews. */
export const SITE_TITLE = `${SITE_NAME}: ${HEADLINE.start.charAt(0).toLowerCase()}${HEADLINE.start.slice(1)} ${HEADLINE.highlight}`;

/** The site's description in search results and link previews. */
export const SITE_DESCRIPTION =
  "Learn HTML, CSS and JavaScript, then build and deploy real full-stack projects. You'll have the skills to pass interviews, read and fix AI-written code, and work on a real team. Your coach guides you and never writes the code for you.";
