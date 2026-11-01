import type { ModuleTopic } from '../types';
import { htmlIntro } from './htmlIntro';
import { orderSummary } from './order-summary';

export const playableTopics: ModuleTopic[] = [htmlIntro, orderSummary];

export const findTopic = (id: string | null): ModuleTopic | undefined =>
  playableTopics.find((topic) => topic.id === id);
