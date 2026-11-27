import { AbsoluteFill, interpolate } from 'remotion';
import { COURSE_PARTS } from '@coding-coach/content';
import { rise, sceneText, useArrive, type SceneProps } from './sceneMotion';

// Beats: "She taps", "Her notes go", "are saved", "Her friend opens", "One tap".

/** What each part does in this one tap. */
const STOPS = [
  'Riya taps Generate',
  'AI writes ten questions',
  'The questions are saved',
  "It opens on her friend's phone",
];

/** Height of one part's row, in px. */
const ROW = 104;

/** One tap followed through the four parts, drawn beside the real app: a dot leaves the Generate button and
 *  stops at each part as the coach names it. Transparent, so the app stays in view. */
export function PartsInAppScene({ beats }: SceneProps) {
  const card = useArrive(beats, -1);
  const at = [useArrive(beats, 0), useArrive(beats, 1), useArrive(beats, 2), useArrive(beats, 3)];
  const all = useArrive(beats, 4);
  // The dot starts on part 1 and moves one row down as each later part is reached.
  const travel = at[1] + at[2] + at[3];

  return (
    <AbsoluteFill
      style={{ ...sceneText, alignItems: 'flex-end', justifyContent: 'center', paddingRight: 40 }}
    >
      <div
        style={{
          width: 400,
          padding: 24,
          borderRadius: 16,
          background: 'var(--color-paper)',
          border: '1px solid var(--color-line)',
          boxShadow: 'var(--shadow-panel)',
          ...rise(card, 20),
        }}
      >
        <div style={{ fontSize: 15, color: 'var(--color-muted)', marginBottom: 12 }}>
          One tap, four parts
        </div>
        <div style={{ position: 'relative' }}>
          <span
            style={{
              position: 'absolute',
              left: 19,
              top: 20,
              width: 2,
              height: ROW * 3,
              background: 'var(--color-line)',
            }}
          />
          <span
            style={{
              position: 'absolute',
              left: 12,
              top: 13 + travel * ROW,
              width: 16,
              height: 16,
              borderRadius: 999,
              background: 'var(--color-coach)',
              boxShadow: '0 0 0 6px var(--color-coach-pale)',
              opacity: at[0],
            }}
          />
          {COURSE_PARTS.map((part, i) => {
            const lit = Math.max(at[i], all);
            return (
              <div
                key={part.name}
                style={{
                  display: 'flex',
                  gap: 18,
                  height: ROW,
                  opacity: interpolate(lit, [0, 1], [0.35, 1]),
                }}
              >
                <span
                  style={{
                    width: 40,
                    height: 40,
                    flexShrink: 0,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: 999,
                    background: lit > 0.5 ? 'var(--color-ink)' : 'var(--color-subtle)',
                    color: lit > 0.5 ? 'var(--color-paper)' : 'var(--color-muted)',
                    fontWeight: 700,
                    position: 'relative',
                  }}
                >
                  {i + 1}
                </span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontSize: 22, fontWeight: 700 }}>{part.name}</span>
                  <span style={{ fontSize: 16, color: 'var(--color-secondary)' }}>{STOPS[i]}</span>
                </span>
              </div>
            );
          })}
        </div>
        <div style={{ fontSize: 18, fontWeight: 600, ...rise(all, 10) }}>
          Every app works like this.
        </div>
      </div>
    </AbsoluteFill>
  );
}
