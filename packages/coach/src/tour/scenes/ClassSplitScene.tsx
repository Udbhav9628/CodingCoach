import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { rise, sceneText, useArrive, type SceneProps } from '../../courseIntro/scenes/sceneMotion';

// Beats: "Both lines" (the rule for p greys both lines), "smaller" (the second line is ringed: it should also be
// smaller, which a rule for p can't do without shrinking both), "A class" (the second line gets class="note"),
// "that line" (the rule for note shrinks only that line).

const BIG = 26;
const SMALL = 17;
/** Grey (g = 1) or the page's ink (g = 0). */
const tone = (g: number) =>
  `color-mix(in srgb, var(--color-ink) ${100 - g * 50}%, var(--color-paper))`;

/** A line of the page, with a ring and what is said about it beside it. */
function Line({
  children,
  size,
  grey,
  ring = 0,
  label,
}: {
  children: ReactNode;
  size: number;
  grey: number;
  ring?: number;
  label?: string;
}) {
  return (
    <div style={{ position: 'relative', margin: '16px 0' }}>
      <div
        style={{
          display: 'inline-block',
          padding: '2px 6px',
          borderRadius: 8,
          fontSize: size,
          color: tone(grey),
          outline: `3px solid color-mix(in srgb, var(--color-coach) ${ring * 100}%, transparent)`,
        }}
      >
        {children}
      </div>
      {label && (
        <span
          style={{
            marginLeft: 18,
            opacity: ring,
            fontSize: 22,
            fontWeight: 600,
            color: 'var(--color-coach)',
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
}

export function ClassSplitScene({ beats }: SceneProps) {
  const both = useArrive(beats, 0);
  const ring = useArrive(beats, 1);
  const classed = useArrive(beats, 2);
  const shrink = useArrive(beats, 3);

  return (
    <AbsoluteFill style={{ ...sceneText, background: 'var(--color-ivory)' }}>
      <div
        style={{
          position: 'absolute',
          left: 240,
          right: 240,
          top: 110,
          padding: '40px 56px',
          borderRadius: 20,
          background: 'var(--color-paper)',
          boxShadow: 'var(--shadow-panel)',
        }}
      >
        <div style={{ fontSize: 48, fontWeight: 700, color: 'var(--color-ink)' }}>Hello World</div>
        <Line size={BIG} grey={both}>
          Welcome to my page.
        </Line>
        <Line
          size={BIG + (SMALL - BIG) * shrink}
          grey={both}
          ring={ring * (1 - shrink)}
          label="should also be smaller"
        >
          <span style={{ position: 'relative' }}>
            <span
              style={{
                position: 'absolute',
                left: -4,
                top: -32,
                opacity: classed,
                transform: `translateY(${(1 - classed) * 8}px)`,
                fontFamily: 'var(--font-mono)',
                fontSize: 20,
                color: 'var(--color-coach)',
                whiteSpace: 'nowrap',
              }}
            >
              {'class="note"'}
            </span>
            Made by Riya, 2nd year.
          </span>
        </Line>
      </div>
      <div
        style={{
          ...rise(classed, 10),
          position: 'absolute',
          left: 0,
          right: 0,
          top: 560,
          textAlign: 'center',
          fontSize: 24,
          color: 'var(--color-ink)',
        }}
      >
        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-coach)' }}>.note</span>{' '}
        picks out only the lines with{' '}
        <span style={{ fontFamily: 'var(--font-mono)' }}>{'class="note"'}</span>
      </div>
    </AbsoluteFill>
  );
}
