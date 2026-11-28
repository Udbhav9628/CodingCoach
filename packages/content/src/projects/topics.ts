import type { ModuleTopic } from '../types';
import { html1Tags, capstone1ResultCard } from './quizme';

export const playableTopics: ModuleTopic[] = [html1Tags, capstone1ResultCard];

export const findTopic = (id: string | null): ModuleTopic | undefined =>
  playableTopics.find((topic) => topic.id === id);
