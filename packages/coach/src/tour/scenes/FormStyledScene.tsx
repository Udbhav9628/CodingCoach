import { AbsoluteFill } from 'remotion';
import { rise, useArrive, type SceneProps } from '../../courseIntro/scenes/sceneMotion';
import { FormPage, STYLE_ORDER } from './FormPage';
import { PAGE } from './MakeQuizDrawing';

// Beats: "With CSS" (styles.css comes to the page), "look like this" (CSS reaches each piece in turn, and each
// one moves and changes from plain HTML to QuizMe's look). Only what the learner builds changes: the same page,
// the same words, styled.

/** How many frames apart CSS reaches each piece. */
const STAGGER = 12;

export function FormStyledScene({ beats }: SceneProps) {
  const css = useArrive(beats, 0);
  // One call per piece, in STYLE_ORDER.
  const progress = [
    useArrive(beats, 1),
    useArrive(beats, 1, STAGGER),
    useArrive(beats, 1, STAGGER * 2),
    useArrive(beats, 1, STAGGER * 3),
    useArrive(beats, 1, STAGGER * 4),
    useArrive(beats, 1, STAGGER * 5),
  ];
  const styled = Object.fromEntries(STYLE_ORDER.map((piece, i) => [piece, progress[i]]));

  return (
    <AbsoluteFill style={{ background: 'var(--color-ivory)' }}>
      <FormPage page={1} form={1} shown={1} styled={styled} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: PAGE.y + PAGE.h + 22,
          display: 'flex',
          justifyContent: 'center',
          ...rise(css, 14),
        }}
      >
        <span
          style={{
            padding: '10px 20px',
            borderRadius: 12,
            background: 'var(--color-coach-pale)',
            border: '1.5px solid var(--color-coach)',
            fontFamily: 'var(--font-mono)',
            fontSize: 22,
            color: 'var(--color-ink)',
          }}
        >
          styles.css
        </span>
      </div>
    </AbsoluteFill>
  );
}
