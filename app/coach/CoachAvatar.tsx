'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useAnimate, type Transition, type TargetAndTransition } from 'framer-motion';
import { useCoachState, type CoachState } from './CoachContext';

// An animated SVG mascot that expresses five states using Framer Motion.

// Ring glow around the avatar changes colour per state.
const ringStyle: Record<CoachState, string> = {
  idle: '0 0 0 2px rgba(139,92,246,0.18)',
  correct: '0 0 0 3px rgba(52,211,153,0.55), 0 0 14px rgba(52,211,153,0.18)',
  wrong: '0 0 0 3px rgba(248,113,113,0.55), 0 0 14px rgba(248,113,113,0.18)',
  thinking: '0 0 0 2px rgba(96,165,250,0.35), 0 0 8px rgba(96,165,250,0.12)',
  celebrating: '0 0 0 3px rgba(251,191,36,0.65), 0 0 16px rgba(251,191,36,0.22)',
};

function SVGCoach({ state, size }: { state: CoachState; size: number }) {
  const [shakeScope, animateShake] = useAnimate();
  const prev = useRef<CoachState>('idle');
  const [bounceKey, setBounceKey] = useState(0);
  const prevBounce = useRef<CoachState>('idle');

  // Re-fire the shake whenever state transitions into 'wrong'.
  useEffect(() => {
    if (state === 'wrong' && prev.current !== 'wrong') {
      animateShake(
        shakeScope.current,
        {
          x: [0, -7, 6, -5, 4, -2, 0],
        },
        { duration: 0.45, ease: 'easeInOut' },
      );
    }
    prev.current = state;
  }, [state, animateShake, shakeScope]);

  useEffect(() => {
    if ((state === 'correct' || state === 'celebrating') && prevBounce.current !== state) {
      queueMicrotask(() => setBounceKey((k) => k + 1));
    }
    prevBounce.current = state;
  }, [state]);

  // Movement: each state drives a different y/scale animation on the wrapper.
  const bounceProps: { animate: TargetAndTransition; transition: Transition } = (() => {
    switch (state) {
      case 'correct':
        return {
          animate: { y: [0, -11, 2, -5, 0], scale: [1, 1.12, 0.97, 1.05, 1] },
          transition: { duration: 0.55, ease: 'easeOut' as const },
        };
      case 'celebrating':
        return {
          animate: { y: [0, -15, 2, -9, 0], scale: [1, 1.18, 0.95, 1.08, 1] },
          transition: { duration: 0.6, ease: 'easeOut' as const },
        };
      case 'thinking':
        return {
          animate: { y: [0, -2, 0] },
          transition: { repeat: Infinity, duration: 2, ease: 'easeInOut' as const },
        };
      default:
        return {
          animate: { y: [0, -3, 0] },
          transition: { repeat: Infinity, duration: 2.6, ease: 'easeInOut' as const },
        };
    }
  })();

  return (
    // shake scope wraps the whole avatar so it can be imperatively animated
    <div ref={shakeScope} style={{ width: size, height: size }}>
      <motion.div
        key={state === 'correct' || state === 'celebrating' ? `${state}-${bounceKey}` : state}
        {...bounceProps}
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 60 60"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Body */}
          <circle cx="30" cy="33" r="24" fill="rgba(139,92,246,0.07)" />
          <circle
            cx="30"
            cy="33"
            r="20"
            fill="#16172a"
            stroke="rgba(139,92,246,0.25)"
            strokeWidth="1.5"
          />
          {/* Graduation cap */}
          <polygon points="30,8 11,19 49,19" fill="#6d28d9" />
          <rect x="11" y="17" width="38" height="5" rx="2.5" fill="#7c3aed" />
          <line
            x1="49"
            y1="19"
            x2="49"
            y2="29"
            stroke="#a78bfa"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="49" cy="30.5" r="2.2" fill="#a78bfa" />
          {/* Eyes */}
          <circle cx="22" cy="38" r="2.8" fill="white" opacity="0.92" />
          <circle cx="38" cy="38" r="2.8" fill="white" opacity="0.92" />
          {/* Pupils — shift based on state */}
          <circle
            cx={state === 'thinking' ? 21.5 : 23}
            cy={state === 'thinking' ? 36.5 : 39}
            r="1.4"
            fill="#16172a"
          />
          <circle
            cx={state === 'thinking' ? 37.5 : 39}
            cy={state === 'thinking' ? 36.5 : 39}
            r="1.4"
            fill="#16172a"
          />
          {/* Mouth — changes shape with state */}
          {state === 'correct' || state === 'celebrating' ? (
            // Big smile
            <path
              d="M 19 46 Q 30 55 41 46"
              stroke="white"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.9"
            />
          ) : state === 'wrong' ? (
            // Flat / concerned
            <path
              d="M 22 48 Q 30 46 38 48"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              opacity="0.75"
            />
          ) : state === 'thinking' ? (
            // Side smirk
            <path
              d="M 23 48 Q 28 46 36 47"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              opacity="0.8"
            />
          ) : (
            // Default small smile
            <path
              d="M 21 46 Q 30 52 39 46"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              opacity="0.85"
            />
          )}
          {/* State-specific accents */}
          {(state === 'correct' || state === 'celebrating') && (
            <>
              <circle cx="14" cy="20" r="2" fill="#34d399" opacity="0.7" />
              <circle cx="46" cy="18" r="1.5" fill="#34d399" opacity="0.6" />
              <circle cx="10" cy="38" r="1.5" fill="#fbbf24" opacity="0.6" />
              <circle cx="50" cy="36" r="1.5" fill="#fbbf24" opacity="0.5" />
            </>
          )}
          {state === 'thinking' && (
            <>
              <circle cx="42" cy="22" r="1.2" fill="#60a5fa" opacity="0.8" />
              <circle cx="46" cy="17" r="0.8" fill="#60a5fa" opacity="0.6" />
              <circle cx="49" cy="13" r="0.5" fill="#60a5fa" opacity="0.4" />
            </>
          )}
        </svg>
      </motion.div>
    </div>
  );
}

// Reads CoachState from context. Wrapped in a glowing ring that colours per state.

export function CoachAvatar({ size = 56 }: { size?: number }) {
  const state = useCoachState();

  return (
    <div className="flex flex-col items-center gap-1.5 shrink-0">
      <motion.div
        animate={{ boxShadow: ringStyle[state] }}
        transition={{ duration: 0.3 }}
        className="rounded-full overflow-hidden"
        style={{ width: size, height: size }}
      >
        <SVGCoach state={state} size={size} />
      </motion.div>
      <span className="text-[9px] font-bold text-gray-600 tracking-widest uppercase">Coach</span>
    </div>
  );
}
