// Route ids and paths, kept apart from the topic data so `proxy.ts` and the landing page can import them without pulling in the lessons.
export const topicPath = (topicId: string) => `/learn?topicId=${topicId}`;

export const HTML_1_TOPIC_ID = 'html-1-tags';
export const HTML_1_PATH = topicPath(HTML_1_TOPIC_ID);

export const HTML_2_TOPIC_ID = 'html-2-form';

export const CSS_1_TOPIC_ID = 'css-1-rules';

/** Lesson 1 with the course intro played first, even for a learner who has seen it. */
export const COURSE_INTRO_PATH = `${HTML_1_PATH}&intro=1`;
