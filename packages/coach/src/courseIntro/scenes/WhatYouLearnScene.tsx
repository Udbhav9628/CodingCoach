import { AbsoluteFill, interpolate } from 'remotion';
import { COURSE_PARTS } from '@coding-coach/content';
import { PartIcon } from './PartIcon';
import { rise, sceneText, useArrive, useBeatAge, type SceneProps } from './sceneMotion';

// Beats: "memorise every tag" and "setup code" (each struck through), "already know" (code you know comes
// ready), "how the front end" (the four parts drawn as one connected app), then "how to read", "write" and
// "fix the code", each lit on its word. The middle is the point: how the parts connect is learned, not skipped.

const SKIP = ['Memorising syntax', 'Typing boilerplate'];
const LEARN = ['Reading code', 'Writing the code that matters', 'Fixing it'];

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const COLUMN_TOP = 150;
const NODE_H = 72;
const NODE_GAP = 34;

/** A column's small heading. */
function Heading({ text, color }: { text: string; color: string }) {
  return (
    <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: 1.5, color, marginBottom: 6 }}>
      {text.toUpperCase()}
    </span>
  );
}

/** Something that isn't spent time on here, struck through on its word. */
function Skipped({ text, strike }: { text: string; strike: number }) {
  return (
    <span style={{ position: 'relative', alignSelf: 'flex-start', fontSize: 28, fontWeight: 600 }}>
      <span style={{ opacity: 1 - strike * 0.55 }}>{text}</span>
      <span
        style={{
          position: 'absolute',
          left: 0,
          top: '52%',
          height: 3,
          width: `${strike * 100}%`,
          background: 'var(--color-ink)',
        }}
      />
    </span>
  );
}

/** What is learned here, lit on its word. */
function Learned({ text, p }: { text: string; p: number }) {
  return (
    <span
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        fontSize: 28,
        fontWeight: 600,
        ...rise(p, 14),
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
          background: 'var(--color-coach)',
          fontSize: 18,
        }}
      >
        ✓
      </span>
      {text}
    </span>
  );
}

/** The four parts as one app, front end to online, each joined to the next as it is drawn. */
function Connected({ age }: { age: number | null }) {
  const shown = (i: number) =>
    age === null ? 0 : interpolate(age - i * 9, [0, 12], [0, 1], clamp);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {COURSE_PARTS.map((part, i) => (
        <div
          key={part.name}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          {i > 0 && (
            <span
              style={{
                width: 3,
                height: NODE_GAP,
                background: 'var(--color-coach)',
                transformOrigin: 'top',
                transform: `scaleY(${shown(i)})`,
              }}
            />
          )}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              width: 340,
              height: NODE_H,
              padding: '0 18px',
              borderRadius: 14,
              background: 'var(--color-paper)',
              border: '1px solid var(--color-line)',
              boxShadow: 'var(--shadow-panel)',
              ...rise(shown(i), 10),
            }}
          >
            <span
              style={{
                display: 'grid',
                placeItems: 'center',
                width: 40,
                height: 40,
                borderRadius: 999,
                background: 'var(--color-ink)',
                color: 'var(--color-paper)',
              }}
            >
              <PartIcon index={i} size={20} />
            </span>
            <span style={{ fontSize: 24, fontWeight: 700 }}>{part.name}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** What is spent time on here, and what isn't: no syntax by heart and no boilerplate; how an app's parts
 *  connect, and reading, writing and fixing the code that matters. */
export function WhatYouLearnScene({ beats }: SceneProps) {
  const title = useArrive(beats, -1);
  const strikes = [useArrive(beats, 0), useArrive(beats, 1)];
  const ready = useArrive(beats, 2);
  const parts = useBeatAge(beats, 3);
  const learned = [useArrive(beats, 4), useArrive(beats, 5), useArrive(beats, 6)];

  return (
    <AbsoluteFill style={{ ...sceneText, background: 'var(--color-ivory)' }}>
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 40,
          fontWeight: 700,
          ...rise(title),
        }}
      >
        What you spend your time on here
      </div>

      <div
        style={{
          position: 'absolute',
          top: COLUMN_TOP,
          left: 60,
          width: 330,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <Heading text="Skip" color="var(--color-muted)" />
        {SKIP.map((text, i) => (
          <Skipped key={text} text={text} strike={strikes[i]} />
        ))}
        <span style={{ fontSize: 20, color: 'var(--color-secondary)', ...rise(ready, 8) }}>
          Code you already know comes ready.
        </span>
      </div>

      <div style={{ position: 'absolute', top: COLUMN_TOP - 10, left: 470 }}>
        <Connected age={parts} />
      </div>

      <div
        style={{
          position: 'absolute',
          top: COLUMN_TOP,
          left: 890,
          width: 340,
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}
      >
        <Heading text="Learn" color="var(--color-ink)" />
        {LEARN.map((text, i) => (
          <Learned key={text} text={text} p={learned[i]} />
        ))}
      </div>
    </AbsoluteFill>
  );
}
