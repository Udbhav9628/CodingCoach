import type { ModuleTopic } from '../types';
import { html1Tags } from './html1Tags';
import { orderSummary } from './order-summary';

export const playableTopics: ModuleTopic[] = [html1Tags, orderSummary];

export const findTopic = (id: string | null): ModuleTopic | undefined =>
  playableTopics.find((topic) => topic.id === id);
