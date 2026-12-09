import { AbsoluteFill } from 'remotion';
import { rise, useArrive, type SceneProps } from '../../courseIntro/scenes/sceneMotion';
import { MakeQuizDrawing } from './MakeQuizDrawing';

// Beats: "these words", "The heading", "line under it", "hints at the bottom".

/** QuizMe's whole Make a quiz page; then its words lift out of it, and each one gets its name. */
export function MakeQuizPageScene({ beats }: SceneProps) {
  const page = useArrive(beats, -1);
  const lift = useArrive(beats, 0);
  const [heading, sub, tip] = [useArrive(beats, 1), useArrive(beats, 2), useArrive(beats, 3)];

  return (
    <AbsoluteFill style={{ background: 'var(--color-ivory)', ...rise(page) }}>
      <MakeQuizDrawing
        lift={lift}
        labels={[
          { line: 0, side: 'left', text: 'heading', p: heading },
          { line: 1, side: 'right', text: 'line under it', p: sub },
          { line: 2, side: 'left', text: 'hints', p: tip },
        ]}
      />
    </AbsoluteFill>
  );
}
