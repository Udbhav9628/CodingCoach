// Route ids and paths, kept apart from the topic data so `proxy.ts` and the landing page can import them without pulling in the lessons.
export const INVOICE_TOPIC_ID = 'invoice-summary';
export const INVOICE_PAGE_PATH = `/learn?topicId=${INVOICE_TOPIC_ID}`;

export const HTML_1_TOPIC_ID = 'html-1-tags';
export const LESSON_1_PATH = `/learn?topicId=${HTML_1_TOPIC_ID}`;
