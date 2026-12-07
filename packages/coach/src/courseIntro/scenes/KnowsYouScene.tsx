import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { rise, sceneText, useArrive, type SceneProps } from './sceneMotion';

// Beats: "what you finished", "where you got stuck", "what helped", "my help fits" (the coach's note on this
// learner), "Submit for review" (a review of their lesson arrives), "where it goes wrong" and "make it better"
// (its two notes, each on its words).

const ROWS = [
  { label: 'Lessons you finished', value: 'Lesson 1 · Lesson 2' },
  { label: 'Where you got stuck', value: 'A missing closing tag' },
  { label: 'What helped you', value: 'Seeing it on the page' },
];

/** What a review says: where the code goes wrong, and how to make it better, each about a real line. */
const NOTES = [
  { mark: '✕', line: 'Line 7', text: "This label isn't around its input." },
  { mark: '↑', line: 'Better', text: 'One main heading per page.' },
];

function Card({ title, p, children }: { title: string; p: number; children: ReactNode }) {
  return (
    <div
      style={{
        width: 540,
        padding: 30,
        borderRadius: 16,
        background: 'var(--color-paper)',
        border: '1px solid var(--color-line)',
        boxShadow: 'var(--shadow-panel)',
        ...rise(p),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <span
          style={{ width: 12, height: 12, borderRadius: 999, background: 'var(--color-coach)' }}
        />
        <span style={{ fontSize: 26, fontWeight: 700 }}>{title}</span>
      </div>
      {children}
    </div>
  );
}

/** The coach's note on this learner filling in, a line for each thing it remembers; then a review of their
 *  lesson, saying where the code goes wrong and how to make it better. */
export function KnowsYouScene({ beats }: SceneProps) {
  const card = useArrive(beats, -1);
  const rows = [useArrive(beats, 0), useArrive(beats, 1), useArrive(beats, 2)];
  const yours = useArrive(beats, 3);
  const review = useArrive(beats, 4);
  const notes = [useArrive(beats, 5), useArrive(beats, 6)];

  return (
    <AbsoluteFill
      style={{
        ...sceneText,
        background: 'var(--color-ivory)',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 36 }}>
        <Card title="What I remember" p={card}>
          {ROWS.map((row, i) => (
            <div
              key={row.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                padding: '12px 0',
                borderTop: '1px solid var(--color-line)',
                ...rise(rows[i], 12),
              }}
            >
              <span style={{ fontSize: 18, color: 'var(--color-secondary)' }}>{row.label}</span>
              <span style={{ fontSize: 22, fontWeight: 600 }}>{row.value}</span>
            </div>
          ))}
          <div
            style={{
              marginTop: 10,
              padding: '12px 16px',
              borderRadius: 12,
              background: 'var(--color-coach-pale)',
              fontSize: 20,
              fontWeight: 600,
              ...rise(yours, 12),
            }}
          >
            Next time, I start from here.
          </div>
        </Card>

        <Card title="Review: Lesson 2" p={review}>
          {NOTES.map((note, i) => (
            <div
              key={note.text}
              style={{
                display: 'flex',
                gap: 14,
                padding: '14px 0',
                borderTop: '1px solid var(--color-line)',
                ...rise(notes[i], 12),
              }}
            >
              <span
                style={{
                  display: 'grid',
                  placeItems: 'center',
                  width: 32,
                  height: 32,
                  flexShrink: 0,
                  borderRadius: 999,
                  background: i === 0 ? 'var(--color-subtle)' : 'var(--color-coach-pale)',
                  fontSize: 18,
                  fontWeight: 700,
                }}
              >
                {note.mark}
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 17,
                    color: 'var(--color-secondary)',
                  }}
                >
                  {note.line}
                </span>
                <span style={{ fontSize: 22, fontWeight: 600 }}>{note.text}</span>
              </span>
            </div>
          ))}
        </Card>
      </div>
    </AbsoluteFill>
  );
}
