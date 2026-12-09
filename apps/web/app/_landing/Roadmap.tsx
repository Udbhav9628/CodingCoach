import { FlagIcon } from '@coding-coach/ui';
import { ROADMAP } from './landingCopy';
import { PAGE_COLUMN, SECTION_SPACE } from './pageColumn';
import { StagePicture } from './QuizMePictures';
import { SectionHeader } from './SectionHeader';
import { StackStrip } from './StackStrip';

type Step = (typeof ROADMAP.steps)[number];
type Stage = Extract<Step, { kind: 'stage' }>;
type Checkpoint = Extract<Step, { kind: 'checkpoint' }>;

/** Each stage's number, counting stages only: the capstones between them are not numbered. */
const STAGE_NUMBER = new Map(
  ROADMAP.steps.filter((step) => step.kind === 'stage').map((step, i) => [step.name, i + 1]),
);

/** The line runs through every marker, at the markers' centre. */
const MARKER = 'absolute left-0 grid size-8 place-items-center rounded-full';

/**
 * A stage: what it lets you do and the words it teaches, beside the app at that point. The words
 * are the real terms, so a beginner meets them here first and knows them later in a job post.
 */
function StageStep({ stage }: { stage: Stage }) {
  return (
    <li className="relative grid items-center gap-x-16 gap-y-6 pb-12 pl-14 lg:grid-cols-2">
      <span
        className={`${MARKER} top-0 border border-line bg-paper text-caption font-semibold text-ink lg:top-1/2 lg:-mt-10`}
      >
        {STAGE_NUMBER.get(stage.name)}
      </span>
      <div>
        <p className="text-small text-secondary">
          <span className="font-semibold text-ink">{stage.name}</span> · {stage.hours}
        </p>
        <h3 className="mt-1 text-card font-bold tracking-heading text-ink">{stage.ableTo}</h3>
        <p className="mt-2 font-mono text-small text-secondary">{stage.learn.join(' · ')}</p>
      </div>
      <StagePicture id={stage.id} />
    </li>
  );
}

/** A capstone: no new ideas, only what you can now do on your own. Marked bolder on the line. */
function CheckpointStep({ checkpoint }: { checkpoint: Checkpoint }) {
  return (
    <li className="relative pb-12 pl-14">
      <span className={`${MARKER} top-1/2 -mt-10 bg-ink text-paper`}>
        <FlagIcon aria-hidden className="size-4" />
      </span>
      <p className="w-fit rounded-card bg-butter-pale px-4 py-2.5 text-body text-ink">
        <span className="font-semibold">{checkpoint.name}</span> · {checkpoint.now}
      </p>
    </li>
  );
}

/**
 * Where the course ends, then how it gets there: the stack at a glance, then one app, QuizMe,
 * growing stage by stage from plain text to a live link, with a capstone after each part where
 * the learner builds on their own.
 */
export function Roadmap() {
  return (
    <section
      id="roadmap"
      aria-labelledby="roadmap-heading"
      className="scroll-mt-17 border-t border-line bg-subtle/60 bg-[linear-gradient(var(--color-line)_1px,transparent_1px),linear-gradient(90deg,var(--color-line)_1px,transparent_1px)] bg-[size:28px_28px] bg-center"
    >
      <div className={`${PAGE_COLUMN} ${SECTION_SPACE}`}>
        <SectionHeader
          id="roadmap-heading"
          label={ROADMAP.label}
          heading={ROADMAP.heading}
          sub={ROADMAP.sub}
        />
        <p className="mt-2 text-center text-small text-secondary">{ROADMAP.forYou}</p>
        <div className="mx-auto mt-12 max-w-5xl">
          <StackStrip />
        </div>
        <ol className="relative mx-auto mt-20 max-w-5xl">
          {/* The line, behind the markers, from the first to the last. */}
          <span aria-hidden className="absolute bottom-12 left-4 top-4 w-px bg-muted/50" />
          {ROADMAP.steps.map((step) =>
            step.kind === 'stage' ? (
              <StageStep key={step.name} stage={step} />
            ) : (
              <CheckpointStep key={step.name} checkpoint={step} />
            ),
          )}
        </ol>
      </div>
    </section>
  );
}
