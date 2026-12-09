import { AbsoluteFill, interpolate } from 'remotion';
import { PartIcon } from './PartIcon';
import { PartsStack } from './PartsStack';
import { rise, sceneText, useArrive, useBeatAge, type SceneProps } from './sceneMotion';

// Beats: "all four parts", "empty folder", "put it online", "We start", "Ready?".

/** The files of the learner's own app, as they will one day write them, with the part each one belongs to. */
const FILES = [
  { name: 'index.html', part: 0 },
  { name: 'styles.css', part: 0 },
  { name: 'script.js', part: 0 },
  { name: 'api/quiz.js', part: 1 },
  { name: 'schema.sql', part: 2 },
];

/** Frames between one file appearing and the next. */
const FILE_EVERY = 12;
/** Frames after "empty folder" before the first file appears, so the folder is seen empty first. */
const FILES_AFTER = 30;

/** An empty folder that fills with the files of an app, then goes online at its own address. */
function OwnApp({ shown, age, online }: { shown: number; age: number | null; online: number }) {
  const fileShown = (i: number) =>
    age === null
      ? 0
      : interpolate(age - FILES_AFTER - i * FILE_EVERY, [0, 10], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const filling = fileShown(0) > 0;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 18,
        width: 320,
        ...rise(shown),
      }}
    >
      <div
        style={{
          width: '100%',
          height: 280,
          borderRadius: 16,
          border: `2px ${filling ? 'solid' : 'dashed'} var(--color-line)`,
          background: 'var(--color-paper)',
          boxShadow: filling ? 'var(--shadow-panel)' : 'none',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 18px',
            borderBottom: '1px solid var(--color-line)',
            fontFamily: 'var(--font-mono)',
            fontSize: 18,
            fontWeight: 600,
          }}
        >
          <svg
            width={22}
            height={22}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z" />
          </svg>
          my-app
        </div>
        <div style={{ position: 'relative', padding: '10px 18px' }}>
          {!filling && (
            <span
              style={{
                position: 'absolute',
                top: 90,
                left: 0,
                right: 0,
                textAlign: 'center',
                fontSize: 18,
                color: 'var(--color-muted)',
              }}
            >
              Empty
            </span>
          )}
          {FILES.map((file, i) => (
            <div
              key={file.name}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '8px 0',
                fontFamily: 'var(--font-mono)',
                fontSize: 17,
                ...rise(fileShown(i), 8),
              }}
            >
              <span style={{ display: 'grid', color: 'var(--color-secondary)' }}>
                <PartIcon index={file.part} size={18} />
              </span>
              {file.name}
            </div>
          ))}
        </div>
      </div>
      {/* Put online: the app's own address, where anyone can open it. */}
      <span
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 18px',
          borderRadius: 999,
          background: 'var(--color-paper)',
          border: '2px solid var(--color-coach)',
          fontFamily: 'var(--font-mono)',
          fontSize: 18,
          ...rise(online, 10),
        }}
      >
        <PartIcon index={3} size={18} />
        my-app.vercel.app
      </span>
    </div>
  );
}

/** The scene is 1280 × 720: the picture sits in the top part and the closing line under it, never on it. */
const CONTENT_TOP = 120;
const CLOSING_TOP = 560;

/** The way ahead: the four parts again, an empty folder that becomes the learner's own app online, and where
 *  lesson 1 starts. */
export function StartScene({ beats }: SceneProps) {
  const parts = useArrive(beats, 0);
  const folder = useArrive(beats, 1);
  const age = useBeatAge(beats, 1);
  const online = useArrive(beats, 2);
  const here = useArrive(beats, 3);
  const ready = useArrive(beats, 4);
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
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: CONTENT_TOP,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          gap: 90,
        }}
      >
        <PartsStack
          shown={layers}
          width={520}
          lit={here > 0 ? 0 : undefined}
          note={{ text: 'Lesson 1 starts here', progress: here }}
        />
        <OwnApp shown={folder} age={age} online={online} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: CLOSING_TOP,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 44,
          fontWeight: 700,
          ...rise(ready),
        }}
      >
        Ready? Let&apos;s start.
      </div>
    </AbsoluteFill>
  );
}
