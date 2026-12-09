import { COURSE_INTRO_PATH } from '@coding-coach/content/routes';
import { NAV } from './landingCopy';

/** The nav's links, in the page's order, the same in the bar and in the menu. */
export const NAV_LINKS = [
  { label: NAV.howItWorks, href: COURSE_INTRO_PATH },
  { label: NAV.whyUs, href: '#why-us' },
  { label: NAV.roadmap, href: '#roadmap' },
  { label: NAV.pricing, href: '#pricing' },
];
