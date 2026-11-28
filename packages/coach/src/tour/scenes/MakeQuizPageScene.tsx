import { AbsoluteFill } from 'remotion';
import { rise, useArrive, type SceneProps } from '../../courseIntro/scenes/sceneMotion';
import { LIFTED_IN_SCENE, MakeQuizDrawing } from './MakeQuizDrawing';
import { SceneLabel } from './SceneLabel';

// Beats: "these words", "The heading", "line under it", "tip".

const GAP = 14;

/** QuizMe's whole Make a quiz page; then its words lift out of it, and each one gets its name. */
export function MakeQuizPageScene({ beats }: SceneProps) {
  const page = useArrive(beats, -1);
  const lift = useArrive(beats, 0);
  const [heading, sub, tip] = [useArrive(beats, 1), useArrive(beats, 2), useArrive(beats, 3)];
  const [h, s, t] = LIFTED_IN_SCENE;

  return (
    <AbsoluteFill style={{ background: 'var(--color-ivory)', ...rise(page) }}>
      <MakeQuizDrawing lift={lift} />
      <SceneLabel x={h.left - GAP} y={h.y} side="left" text="heading" p={heading} />
      <SceneLabel x={s.right + GAP} y={s.y} side="right" text="line under it" p={sub} />
      <SceneLabel x={t.left - GAP} y={t.y} side="left" text="tip" p={tip} />
    </AbsoluteFill>
  );
}
