'use client';

import { createContext, useContext } from 'react';

export type CoachState = 'idle' | 'correct' | 'wrong' | 'thinking' | 'celebrating';

export const CoachStateContext = createContext<CoachState>('idle');
export const useCoachState = () => useContext(CoachStateContext);
