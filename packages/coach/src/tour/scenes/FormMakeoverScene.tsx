import { AbsoluteFill } from 'remotion';
import { sceneText, useArrive, type SceneProps } from '../../courseIntro/scenes/sceneMotion';
import { FormPage, STYLE_ORDER } from './FormPage';
import { SCENE_WIDTH } from '../../courseIntro/constants';
import { PAGE } from './MakeQuizDrawing';

// Beats: "This is your page now" (the plain form arrives, labelled HTML only), "With CSS" (each piece moves
// and takes its styled look, one after another, and the label changes to HTML and CSS). The page is shown in full
// before and after, so the learner sees the change, not just the end.

/** How many frames apart the styling reaches each piece. */
const STAGGER = 12;

export function FormMakeoverScene({ beats }: SceneProps) {
  const plain = useArrive(beats, 0);
  const css = useArrive(beats, 1);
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
      <FormPage page={plain} form={1} shown={1} styled={styled} />
      <div
        style={{
          position: 'absolute',
          // In the page's own address bar, on the right: under the page, the caption covered it.
          right: SCENE_WIDTH - PAGE.x - PAGE.w + 16,
          top: PAGE.y + PAGE.bar / 2,
          display: 'flex',
          justifyContent: 'flex-end',
          ...sceneText,
        }}
      >
        <span
          style={{
            position: 'absolute',
            right: 0,
            opacity: plain * (1 - css),
            transform: `translateY(calc(-50% + ${(1 - plain) * 10}px))`,
            padding: '4px 14px',
            borderRadius: 12,
            background: 'var(--color-paper)',
            border: '1.5px solid var(--color-ink)',
            fontFamily: 'var(--font-mono)',
            fontSize: 16,
            color: 'var(--color-ink)',
          }}
        >
          HTML only
        </span>
        <span
          style={{
            position: 'absolute',
            right: 0,
            opacity: css,
            transform: `translateY(calc(-50% + ${(1 - css) * 10}px))`,
            padding: '4px 14px',
            borderRadius: 12,
            background: 'var(--color-coach-pale)',
            border: '1.5px solid var(--color-coach)',
            fontFamily: 'var(--font-mono)',
            fontSize: 16,
            color: 'var(--color-ink)',
          }}
        >
          HTML + styles.css
        </span>
      </div>
    </AbsoluteFill>
  );
}
