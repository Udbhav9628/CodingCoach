import { AbsoluteFill } from 'remotion';
import { rise, sceneText, useArrive, type SceneProps } from './sceneMotion';

// Beats: "Which lessons", "stuck before", "what helped", "made for you", then two that only move the pointer.

const ROWS = [
  { label: 'Lessons you finished', value: 'Lesson 1 · Lesson 2' },
  { label: 'Where you got stuck', value: 'A missing closing tag' },
  { label: 'What helped you', value: 'Seeing it change on the page' },
];

/** The coach's note on this learner filling in, a line for each thing it remembers. */
export function KnowsYouScene({ beats }: SceneProps) {
  const card = useArrive(beats, -1);
  const rows = [useArrive(beats, 0), useArrive(beats, 1), useArrive(beats, 2)];
  const yours = useArrive(beats, 3);

  return (
    <AbsoluteFill
      style={{
        ...sceneText,
        background: 'var(--color-ivory)',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: 760,
          padding: 36,
          borderRadius: 16,
          background: 'var(--color-paper)',
          border: '1px solid var(--color-line)',
          boxShadow: 'var(--shadow-panel)',
          ...rise(card),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
          <span
            style={{ width: 14, height: 14, borderRadius: 999, background: 'var(--color-coach)' }}
          />
          <span style={{ fontSize: 28, fontWeight: 700 }}>What your coach remembers</span>
        </div>
        {ROWS.map((row, i) => (
          <div
            key={row.label}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 24,
              padding: '18px 0',
              borderTop: '1px solid var(--color-line)',
              fontSize: 24,
              ...rise(rows[i], 14),
            }}
          >
            <span style={{ color: 'var(--color-secondary)' }}>{row.label}</span>
            <span style={{ fontWeight: 600 }}>{row.value}</span>
          </div>
        ))}
        <div
          style={{
            marginTop: 16,
            padding: '16px 20px',
            borderRadius: 12,
            background: 'var(--color-coach-pale)',
            fontSize: 24,
            fontWeight: 600,
            ...rise(yours, 14),
          }}
        >
          So my help starts from where you are.
        </div>
      </div>
    </AbsoluteFill>
  );
}
