import type { ModuleTopic } from '../types';
import { html1Tags } from './html-1-tags';
import { invoiceSummary } from './invoice-summary';

const playableTopics: ModuleTopic[] = [html1Tags, invoiceSummary];

export const findTopic = (id: string | null): ModuleTopic | undefined =>
  playableTopics.find((topic) => topic.id === id);
