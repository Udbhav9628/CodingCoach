import { AbsoluteFill, interpolate } from 'remotion';
import { CURSOR_PATH } from '../pointerGeometry';
import { SERIF } from './MakeQuizDrawing';
import {
  rise,
  sceneText,
  useArrive,
  useBeatAge,
  type SceneProps,
} from '../../courseIntro/scenes/sceneMotion';

// Beats: "the field's label" (label tags close around the word and its field), "click the word" (a pointer
// moves to the word and clicks), "you're in the field" (the field lights up, with the text cursor in it).

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const WORD = { x: 420, y: 360 };

/** A label at work: it wraps the word and its field, so clicking the word puts you in the field. */
export function LabelTiesScene({ beats }: SceneProps) {
  const page = useArrive(beats, -1);
  const wrapped = useArrive(beats, 0);
  const move = useArrive(beats, 1);
  const clickAge = useBeatAge(beats, 1);
  const focus = useArrive(beats, 2);
  const focusAge = useBeatAge(beats, 2) ?? 0;
  // The click lands once the pointer has reached the word.
  const press = clickAge === null ? 0 : interpolate(clickAge, [16, 20, 26], [0, 1, 0], clamp);
  const caret = focus > 0.5 && Math.floor(focusAge / 15) % 2 === 0;

  return (
    <AbsoluteFill style={{ ...sceneText, background: 'var(--color-ivory)' }}>
      <div
        style={{
          position: 'absolute',
          left: 260,
          top: 200,
          width: 760,
          height: 320,
          borderRadius: 20,
          background: 'var(--color-paper)',
          border: '1px solid var(--color-line)',
          boxShadow: 'var(--shadow-panel)',
          ...rise(page, 20),
        }}
      />
      {/* The word and its field, with the label tags closing around both. */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 320,
          display: 'flex',
          justifyContent: 'center',
          opacity: page,
        }}
      >
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '18px 24px',
            fontFamily: SERIF,
            fontSize: 34,
            color: '#000000',
          }}
        >
          <span
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 16,
              border: '3px solid var(--color-coach)',
              opacity: wrapped,
              transform: `scale(${1.12 - wrapped * 0.12})`,
            }}
          />
          <span
            style={{
              position: 'absolute',
              left: 16,
              top: -38,
              padding: '2px 12px',
              borderRadius: 8,
              background: 'var(--color-coach)',
              fontFamily: 'var(--font-mono)',
              fontSize: 20,
              fontWeight: 700,
              color: 'var(--color-ink)',
              ...rise(wrapped, 8),
            }}
          >
            &lt;label&gt;
          </span>
          <span>Question</span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              width: 300,
              height: 48,
              padding: '0 10px',
              borderRadius: 4,
              border: `${focus > 0.5 ? 3 : 2}px solid ${focus > 0.5 ? '#1a73e8' : '#767676'}`,
              background: '#ffffff',
            }}
          >
            {caret && <span style={{ width: 2, height: 30, background: '#000000' }} />}
          </span>
        </div>
      </div>
      {/* The pointer: in from the side, onto the word, and a click. */}
      <svg
        width={34}
        height={34}
        viewBox="0 0 24 24"
        style={{
          position: 'absolute',
          left: interpolate(move, [0, 1], [WORD.x - 260, WORD.x]),
          top: interpolate(move, [0, 1], [WORD.y + 140, WORD.y]),
          opacity: move,
          transform: `scale(${1 - press * 0.18})`,
          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.25))',
        }}
        aria-hidden
      >
        <path
          d={CURSOR_PATH}
          fill="#ffffff"
          stroke="#202020"
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      </svg>
    </AbsoluteFill>
  );
}
