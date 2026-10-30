'use client';

import { createContext, useContext } from 'react';

// Five states the coach character cycles through as the learner works.
// TheoryFlow manages the active state; CoachAvatar reacts to it.

export type CoachState = 'idle' | 'correct' | 'wrong' | 'thinking' | 'celebrating';

export const CoachStateContext = createContext<CoachState>('idle');
export const useCoachState = () => useContext(CoachStateContext);
