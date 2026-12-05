import { AbsoluteFill, interpolate } from 'remotion';
import { Marked } from './Marked';
import { rise, useArrive, useBeatAge, type SceneProps } from './sceneMotion';

// Beats: "From start", "on your own", "full stack", "that will be you".

/** The promise, on a dark screen: a complete web app, start to end, on your own, which is what a full stack
 *  developer does. */
export function PromiseScene({ beats }: SceneProps) {
  const hello = useArrive(beats, -1);
  const app = useArrive(beats, -1, 18);
  const ends = useArrive(beats, 0);
  const line = useBeatAge(beats, 0);
  const own = useArrive(beats, 1);
  const stack = useArrive(beats, 2);
  const marker = useArrive(beats, 2, 10);
  const you = useArrive(beats, 3);
  const drawn =
    line === null
      ? 0
      : interpolate(line, [6, 36], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        background: 'var(--color-code-bg)',
        color: 'var(--color-code-text)',
        fontFamily: 'var(--font-sans)',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
        <div style={{ fontSize: 30, color: 'var(--color-code-text-muted)', ...rise(hello) }}>
          Hi, welcome!
        </div>
        <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1, ...rise(app) }}>
          You&apos;ll build a complete web app.
        </div>

        <div
          style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 22, opacity: ends }}
        >
          <span>Start</span>
          <span
            style={{ width: 10, height: 10, borderRadius: 999, background: 'var(--color-coach)' }}
          />
          <span
            style={{
              width: 360,
              height: 2,
              background: 'var(--color-code-line)',
              position: 'relative',
            }}
          >
            <span
              style={{
                position: 'absolute',
                inset: 0,
                width: `${drawn * 100}%`,
                background: 'var(--color-coach)',
              }}
            />
          </span>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: 999,
              background: drawn >= 1 ? 'var(--color-coach)' : 'var(--color-code-line)',
            }}
          />
          <span>End</span>
          <span style={{ marginLeft: 24, fontWeight: 600, ...rise(own, 12) }}>On your own.</span>
        </div>

        <div
          style={{ height: 1, width: 520, background: 'var(--color-code-line)', opacity: stack }}
        />

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, ...rise(stack) }}>
          <span
            style={{
              fontSize: 26,
              fontWeight: 600,
              padding: '6px 16px',
              borderRadius: 999,
              background: 'var(--color-butter)',
              color: 'var(--color-ink)',
              opacity: you,
              transform: `scale(${0.6 + you * 0.4})`,
            }}
          >
            You
          </span>
          <span style={{ fontSize: 56, fontWeight: 700 }}>
            <Marked progress={marker} color="var(--color-coach)">
              Full stack developer
            </Marked>
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
}
