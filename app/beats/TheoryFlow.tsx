'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { CoachStateContext, type CoachState } from '@/app/coach/CoachContext';
import type { TheorySection, TopicTask } from '@/app/content';
import { ArrowLeftIcon } from '@/app/ui/Icons';
import { BeatProgress } from './BeatProgress';
import { QueueBeat } from './QueueBeat';
import { EvalBeat } from './EvalBeat';
import { CauseBeat } from './CauseBeat';
import { PredictBeat } from './PredictBeat';
import { BlueprintBeat } from './BlueprintBeat';
import { MemoryBoxBeat } from './MemoryBoxBeat';
import { ArenaBeat } from './ArenaBeat';
import { LockBeat } from './LockBeat';
import { LockPickBeat } from './LockPickBeat';
import { EditLockBeat } from './EditLockBeat';
import { QuotesRevealBeat } from './QuotesRevealBeat';
import { ValueTapBeat } from './ValueTapBeat';
import { CollideBeat } from './CollideBeat';
import { MachineBeat } from './MachineBeat';
import { OperateBeat } from './OperateBeat';
import { ReduceBeat } from './ReduceBeat';
import { AskBeat } from './AskBeat';
import { DemoBeat } from './DemoBeat';
import { TheoryAppMirror } from './TheoryAppMirror';
import { TheoryStage, TheoryStageContext } from './TheoryStage';
import type { PreviewFile } from '@/app/workspace/previewRuntime';
import { MismatchBeat } from './MismatchBeat';
import posthog from 'posthog-js';

// A plain cross-fade. No slide, and no celebration between beats: the win belongs in the beat.

interface Props {
  theory: TheorySection;
  topicTitle: string;
  topicId: string;
  onComplete: () => void;
  onBack?: () => void;
  /** The exercise's real app, when it has one. Beats that author `mirror` show
   *  it beside themselves and script it step by step. */
  appProject?: { files: PreviewFile[] };
  /** The finished page for a `demo` beat (try other orders on the live preview). */
  demoApp?: NonNullable<TopicTask['demoApp']>;
}

const beatVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

export function TheoryFlow({
  theory,
  topicTitle,
  topicId,
  onComplete,
  onBack,
  appProject,
  demoApp,
}: Props) {
  const beats = theory.beats ?? [];
  const [index, setIndex] = useState(0);
  const [canTestOut, setCanTestOut] = useState(false);

  const beat = beats[index];
  const derivedCoach: CoachState = beat?.kind === 'blueprint' ? 'thinking' : 'idle';
  const [coachFlash, setCoachFlash] = useState<CoachState | null>(null);
  const beatCoachKey = `${index}:${beat?.kind ?? ''}`;
  const [coachBeatKey, setCoachBeatKey] = useState(beatCoachKey);
  if (coachBeatKey !== beatCoachKey) {
    setCoachBeatKey(beatCoachKey);
    setCoachFlash(null);
  }
  const coachState = coachFlash ?? derivedCoach;
  const coachResetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirst = index === 0;
  const isLast = index === beats.length - 1;

  // Milestones a beat has emitted drive the mirrored app. Scoped to the beat index, so a new beat starts clean.
  const [milestones, setMilestones] = useState<{ index: number; list: string[] }>({
    index: 0,
    list: [],
  });
  const reached = milestones.index === index ? milestones.list : [];
  const markMilestone = useCallback(
    (name: string) =>
      setMilestones((prev) => {
        const base = prev.index === index ? prev.list : [];
        return base.includes(name) ? prev : { index, list: [...base, name] };
      }),
    [index],
  );
  const [mirrorHeight, setMirrorHeight] = useState(420);
  const mirror = beat && 'mirror' in beat ? beat.mirror : undefined;
  const showMirror = !!mirror && !!appProject?.files?.length;

  // One panel for the whole arc, not remounted per beat, so it animates the difference instead of reprinting.
  const panel = beat && 'panel' in beat ? beat.panel : undefined;
  const showStage = !!panel && !showMirror;
  const [stage, setStage] = useState({ index: 0, ready: false });
  if (stage.index !== index) setStage({ index, ready: false });
  const stageValue = useMemo(() => ({ ready: stage.ready }), [stage.ready]);

  useEffect(() => {
    posthog.capture('theory_flow_viewed', {
      topic_id: topicId,
      topic_title: topicTitle,
      beat_count: beats.length,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Set a transient coach state then auto-reset to the beat's default after `ms`.
  function flashCoach(state: CoachState, ms: number) {
    if (coachResetTimer.current) clearTimeout(coachResetTimer.current);
    setCoachFlash(state);
    coachResetTimer.current = setTimeout(() => setCoachFlash(null), ms);
  }

  function advance() {
    if (isLast) {
      finish();
      return;
    }
    posthog.capture('theory_beat_advanced', {
      topic_id: topicId,
      from_beat: index,
      beat_kind: beat?.kind,
    });
    setIndex((i) => i + 1);
    setCanTestOut(false);
  }

  // Flash a brief coach reaction, then fade to the next beat immediately — no
  // overlay blocking the transition.
  function handleBeatComplete() {
    setCoachFlash('celebrating');
    advance();
  }

  function finish() {
    posthog.capture('theory_flow_completed', { topic_id: topicId, topic_title: topicTitle });
    onComplete();
  }

  function back() {
    if (index > 0) {
      setIndex((i) => i - 1);
      setCanTestOut(false);
      return;
    }
    onBack?.();
  }

  if (!beat) {
    onComplete();
    return null;
  }

  return (
    <CoachStateContext.Provider value={coachState}>
      <TheoryStageContext.Provider value={stageValue}>
        <div className="h-full w-full flex flex-col bg-background">
          {/* Header */}
          <div className="h-11 px-4 border-b border-border/40 bg-surface/30 shrink-0 flex items-center gap-2">
            {(index > 0 || onBack) && (
              <button
                onClick={back}
                className="p-1.5 rounded-md hover:bg-white/10 text-text-low hover:text-text-high transition-colors shrink-0"
              >
                <ArrowLeftIcon className="w-4 h-4" />
              </button>
            )}
            <span className="text-[13px] font-semibold text-white truncate flex-1">
              {topicTitle}
            </span>
            <BeatProgress current={index} total={beats.length} />
            <button
              onClick={finish}
              className="ml-2 text-[12px] text-gray-500 hover:text-white border border-white/10 hover:border-white/25 bg-white/[0.03] hover:bg-white/[0.07] rounded-lg px-3 py-1.5 transition-all shrink-0"
            >
              Skip to exercises
            </button>
          </div>

          {/* Body — the beat, and beside it whatever the arc is ABOUT: the
          exercise's real app when it mirrors one, otherwise the drawn artifact.
          Either way it gets its own column, so it stays put while the beats
          change around it. On a narrow screen it pins to the top instead
          (theory is not desktop-gated — only the editor stage is). */}
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
            {showStage && panel && (
              <aside className="order-first md:order-last w-full md:w-[380px] shrink-0 border-b md:border-b-0 md:border-l border-border/40 bg-background overflow-y-auto max-h-[38vh] md:max-h-none p-5">
                <TheoryStage
                  panel={panel}
                  reached={reached}
                  onReady={(ready) => setStage({ index, ready })}
                />
              </aside>
            )}
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden relative">
              {/* ── Beat content ─────────────────────────────────────────────────── */}
              {/* LayoutGroup scopes the layoutId="variable-box" animation so the box
            can fly between MemoryBoxBeat and BlueprintBeat. */}
              <LayoutGroup>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={index}
                    variants={beatVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.22, ease: 'easeInOut' }}
                    className="min-h-full flex flex-col items-center justify-center px-8 py-16"
                  >
                    {beat.kind === 'queue' && (
                      <QueueBeat beat={beat} onContinue={handleBeatComplete} />
                    )}

                    {beat.kind === 'eval' && (
                      <EvalBeat beat={beat} onContinue={handleBeatComplete} />
                    )}

                    {beat.kind === 'cause' && (
                      <CauseBeat beat={beat} onContinue={handleBeatComplete} />
                    )}

                    {beat.kind === 'memory-box' && (
                      <MemoryBoxBeat beat={beat} onContinue={handleBeatComplete} />
                    )}

                    {beat.kind === 'arena' && (
                      <ArenaBeat beat={beat} onContinue={handleBeatComplete} />
                    )}

                    {beat.kind === 'lock' && (
                      <LockBeat beat={beat} onContinue={handleBeatComplete} />
                    )}

                    {beat.kind === 'lock-pick' && (
                      <LockPickBeat beat={beat} onContinue={handleBeatComplete} />
                    )}

                    {beat.kind === 'predict' && (
                      <PredictBeat
                        beat={beat}
                        onResolved={({ correct, firstTry }) => {
                          flashCoach(correct ? 'correct' : 'wrong', correct ? 1400 : 900);
                          // The artifact answers too — rows gated on `solved` land now.
                          if (correct) markMilestone('solved');
                          if (correct && firstTry && isFirst) setCanTestOut(true);
                        }}
                        onContinue={handleBeatComplete}
                      />
                    )}

                    {beat.kind === 'blueprint' && (
                      <BlueprintBeat beat={beat} onContinue={handleBeatComplete} />
                    )}

                    {beat.kind === 'value-tap' && (
                      <ValueTapBeat beat={beat} onContinue={handleBeatComplete} />
                    )}

                    {beat.kind === 'collide' && (
                      <CollideBeat beat={beat} onContinue={handleBeatComplete} />
                    )}

                    {beat.kind === 'machine' && (
                      <MachineBeat
                        beat={beat}
                        onMilestone={markMilestone}
                        onContinue={handleBeatComplete}
                      />
                    )}

                    {beat.kind === 'operate' && (
                      <OperateBeat
                        beat={beat}
                        onMilestone={markMilestone}
                        onContinue={handleBeatComplete}
                      />
                    )}

                    {beat.kind === 'reduce' && (
                      <ReduceBeat
                        beat={beat}
                        onMilestone={markMilestone}
                        onContinue={handleBeatComplete}
                      />
                    )}

                    {/* The finished product, live — handed over before the build. */}
                    {beat.kind === 'demo' && demoApp && (
                      <DemoBeat beat={beat} spec={demoApp} onDone={handleBeatComplete} />
                    )}

                    {beat.kind === 'ask' && <AskBeat beat={beat} onContinue={handleBeatComplete} />}

                    {beat.kind === 'mismatch' && (
                      <MismatchBeat beat={beat} onContinue={handleBeatComplete} />
                    )}

                    {beat.kind === 'quotes-reveal' && (
                      <QuotesRevealBeat beat={beat} onContinue={handleBeatComplete} />
                    )}

                    {beat.kind === 'edit-lock' && (
                      <EditLockBeat beat={beat} onEnterEditor={finish} />
                    )}

                    {canTestOut && (
                      <button
                        onClick={finish}
                        className="mt-6 text-[13px] text-gray-500 hover:text-gray-300 transition-colors"
                      >
                        I already know this — take me to the editor →
                      </button>
                    )}
                  </motion.div>
                </AnimatePresence>
              </LayoutGroup>
            </div>

            {showMirror && mirror && appProject && (
              <aside className="hidden md:block w-[400px] shrink-0 border-l border-border/40 bg-background overflow-y-auto p-5">
                <TheoryAppMirror
                  key={index}
                  files={appProject.files}
                  mirror={mirror}
                  reached={reached}
                  initialHeight={mirrorHeight}
                  onHeight={setMirrorHeight}
                />
              </aside>
            )}
          </div>
        </div>
      </TheoryStageContext.Provider>
    </CoachStateContext.Provider>
  );
}
