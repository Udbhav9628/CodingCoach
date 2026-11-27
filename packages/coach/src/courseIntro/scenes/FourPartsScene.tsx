import { AbsoluteFill, interpolate } from 'remotion';
import { COURSE_PARTS } from '@coding-coach/content';
import { Marked } from './Marked';
import { PartsStack } from './PartsStack';
import { rise, sceneText, useArrive, type SceneProps } from './sceneMotion';

// Beats: "One:", "Two:", "Three:", "Four:", "Learn these four", "your own idea".

const APPS = ['Food order', 'Booking', 'Chat', 'Your idea'];
const APPS_WIDTH = 418;
const GAP = 64;

/** The four parts build up one by one, then step aside for the apps they make. */
export function FourPartsScene({ beats }: SceneProps) {
  const title = useArrive(beats, -1);
  const layers = [
    useArrive(beats, 0),
    useArrive(beats, 1),
    useArrive(beats, 2),
    useArrive(beats, 3),
  ];
  const apps = useArrive(beats, 4);
  const own = useArrive(beats, 5);
  // The apps hang to the right of the stack, so the stack steps left by half their width to keep it all centred.
  const slide = interpolate(apps, [0, 1], [0, -(APPS_WIDTH + GAP) / 2]);

  return (
    <AbsoluteFill
      style={{
        ...sceneText,
        background: 'var(--color-ivory)',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ position: 'relative', transform: `translateX(${slide}px)` }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ fontSize: 40, fontWeight: 700, ...rise(title) }}>
            Every web app has four parts
          </div>
          <PartsStack shown={layers} width={600} />
        </div>
        {apps > 0 && (
          <div
            style={{
              position: 'absolute',
              left: '100%',
              top: '50%',
              marginLeft: GAP,
              width: APPS_WIDTH,
              transform: 'translateY(-50%)',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 200px)',
              gap: 18,
            }}
          >
            {APPS.map((name, i) => {
              const p = Math.min(1, Math.max(0, apps * 1.6 - i * 0.2));
              const mine = i === APPS.length - 1;
              return (
                <div
                  key={name}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    padding: 16,
                    borderRadius: 14,
                    background: 'var(--color-paper)',
                    border: `1px solid ${mine && own ? 'var(--color-coach)' : 'var(--color-line)'}`,
                    boxShadow: 'var(--shadow-panel)',
                    ...rise(p, 16),
                  }}
                >
                  {/* Each app is the same four parts: one stripe for each. */}
                  {COURSE_PARTS.map((part, j) => (
                    <span
                      key={part.name}
                      style={{
                        height: 10,
                        width: `${100 - j * 14}%`,
                        borderRadius: 999,
                        background: j === 0 ? 'var(--color-ink)' : 'var(--color-subtle)',
                      }}
                    />
                  ))}
                  <span style={{ marginTop: 8, fontSize: 20, fontWeight: 600 }}>
                    {mine ? <Marked progress={own}>{name}</Marked> : name}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
}
