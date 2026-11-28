import { AbsoluteFill } from 'remotion';
import { useArrive, type SceneProps } from '../../courseIntro/scenes/sceneMotion';
import { FileChips } from './FileChips';
import { LIFTED_IN_SCENE, MakeQuizDrawing } from './MakeQuizDrawing';
import { SceneLabel } from './SceneLabel';

// Beats: "has CSS", "colour, size", "remove the CSS", "colour is gone", "still here".

const GAP = 14;

/** The Make a quiz page's words and the files they are made of. Labels show what their CSS does; then
 *  styles.css is removed, the labels go with it, and the words stay on a plain page. */
export function RemoveCssScene({ beats }: SceneProps) {
  const files = useArrive(beats, 0);
  // The four labels come in one after another.
  const said = [
    useArrive(beats, 1),
    useArrive(beats, 1, 8),
    useArrive(beats, 1, 16),
    useArrive(beats, 1, 24),
  ];
  const removed = useArrive(beats, 2);
  const plain = useArrive(beats, 2, 18);
  const gone = useArrive(beats, 3);
  const words = useArrive(beats, 4);
  const label = (i: number) => said[i] * (1 - removed);
  const [h, s, t] = LIFTED_IN_SCENE;

  return (
    <AbsoluteFill style={{ background: 'var(--color-ivory)' }}>
      <MakeQuizDrawing plain={plain} noCss={gone} marked={words} />
      <SceneLabel x={h.left - GAP} y={h.y} side="left" badge="CSS" text="very big" p={label(0)} />
      <SceneLabel
        x={h.right + GAP}
        y={h.y}
        side="right"
        badge="CSS"
        text="in the middle"
        p={label(1)}
      />
      <SceneLabel x={s.right + GAP} y={s.y} side="right" badge="CSS" text="grey" p={label(2)} />
      <SceneLabel x={t.left - GAP} y={t.y} side="left" badge="CSS" text="small" p={label(3)} />
      <FileChips shown={files} css={1 - removed} />
    </AbsoluteFill>
  );
}
