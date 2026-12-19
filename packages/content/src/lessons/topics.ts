import type { ModuleTopic } from '../types';
import { html1Tags } from './html-1-tags';
import { html2Form } from './html-2-form';
import { css1Rules } from './css-1-rules';

/** The playable lessons in roadmap order. */
export const playableTopics: ModuleTopic[] = [html1Tags, html2Form, css1Rules];

export const findTopic = (id: string | null): ModuleTopic | undefined =>
  playableTopics.find((topic) => topic.id === id);

/** The lesson after this one on the roadmap, or undefined when it isn't built yet. */
export const nextTopic = (id: string): ModuleTopic | undefined => {
  const at = playableTopics.findIndex((topic) => topic.id === id);
  return at === -1 ? undefined : playableTopics[at + 1];
};
