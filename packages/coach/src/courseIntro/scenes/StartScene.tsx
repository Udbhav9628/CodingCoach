import { AbsoluteFill, interpolate } from 'remotion';
import { PartsStack } from './PartsStack';
import { rise, sceneText, useArrive, type SceneProps } from './sceneMotion';

// Beats: "all four parts", "empty folder", "We start", "Ready?".

/** The way ahead: the four parts again, an empty folder that becomes an app, and where lesson 1 starts. */
export function StartScene({ beats }: SceneProps) {
  const parts = useArrive(beats, 0);
  const folder = useArrive(beats, 1);
  const grows = useArrive(beats, 1, 24);
  const here = useArrive(beats, 2);
  const ready = useArrive(beats, 3);
  const layers = [0, 1, 2, 3].map((i) =>
    interpolate(parts, [i * 0.15, i * 0.15 + 0.4], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  return (
    <AbsoluteFill
      style={{
        ...sceneText,
        background: 'var(--color-ivory)',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 120 }}>
        <PartsStack
          shown={layers}
          width={520}
          lit={here > 0 ? 0 : undefined}
          note={{ text: 'You start here', progress: here }}
        />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            ...rise(folder),
          }}
        >
          {/* An empty folder that fills in as your own app. */}
          <div
            style={{
              width: 260,
              height: 190,
              borderRadius: 14,
              border: `2px ${grows > 0.5 ? 'solid' : 'dashed'} var(--color-line)`,
              background: 'var(--color-paper)',
              padding: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            {[90, 60, 75, 40].map((w, i) => (
              <span
                key={w}
                style={{
                  height: 14,
                  width: `${w}%`,
                  borderRadius: 999,
                  background: i === 0 ? 'var(--color-ink)' : 'var(--color-subtle)',
                  opacity: interpolate(grows, [i * 0.2, i * 0.2 + 0.3], [0, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }),
                }}
              />
            ))}
          </div>
          <span style={{ fontSize: 22, color: 'var(--color-secondary)' }}>
            {grows > 0.5 ? 'Your own app' : 'An empty folder'}
          </span>
        </div>
      </div>
      <div
        style={{ position: 'absolute', bottom: 70, fontSize: 44, fontWeight: 700, ...rise(ready) }}
      >
        Ready? Let&apos;s start.
      </div>
    </AbsoluteFill>
  );
}
