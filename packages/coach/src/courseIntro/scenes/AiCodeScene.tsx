import { AbsoluteFill, interpolate } from 'remotion';
import { rise, useArrive, useBeatAge, type SceneProps } from './sceneMotion';

// Beats: "tell it what to build", "check that it's right", "fix it when", "understand the code". Drawn over the
// editor: AI pours out code faster than anyone types, and beside it are the three jobs that are still the
// learner's, each landing on its words. Understanding the code is what all three need.

/** Code AI might write for the form: real enough to look like work, not meant to be read here. */
const CODE = [
  'const title = document.getElementById("title");',
  'const notes = document.getElementById("notes");',
  'generate.addEventListener("click", () => {',
  '  if (title.value === "") {',
  '    error.textContent = "Give your quiz a title.";',
  '  } else if (notes.value.length < minNotes) {',
  '    error.textContent = "Paste more notes.";',
  '  }',
  '});',
];
/** Frames between one line appearing and the next: fast, the way AI writes. */
const LINE_EVERY = 3;

const JOBS = ['What should it build?', 'Is it right?', 'It broke. Why?'];

/** AI writing code fast, and the three questions only someone who understands code can answer. */
export function AiCodeScene({ beats }: SceneProps) {
  const age = useBeatAge(beats, -1) ?? 0;
  const jobs = [useArrive(beats, 0), useArrive(beats, 1), useArrive(beats, 2)];
  const you = useArrive(beats, 3);

  return (
    <AbsoluteFill
      style={{
        background: 'var(--color-code-bg)',
        color: 'var(--color-code-text)',
        fontFamily: 'var(--font-sans)',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
        <div
          style={{
            width: 700,
            padding: '24px 28px',
            borderRadius: 20,
            border: '1px solid var(--color-code-line)',
            background: 'var(--color-code-hover)',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              marginBottom: 16,
              padding: '4px 14px',
              borderRadius: 999,
              background: 'var(--color-code-bg)',
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            AI
          </span>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 19, lineHeight: 1.65 }}>
            {CODE.map((code, i) => (
              <div
                key={code}
                style={{
                  whiteSpace: 'pre',
                  opacity: interpolate(age - 8 - i * LINE_EVERY, [0, 4], [0, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }),
                }}
              >
                {code}
              </div>
            ))}
          </div>
        </div>

        <div style={{ width: 380, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {JOBS.map((job, i) => (
            <span
              key={job}
              style={{
                padding: '14px 20px',
                borderRadius: 14,
                border: '1px solid var(--color-code-line)',
                background: 'var(--color-code-hover)',
                fontSize: 26,
                fontWeight: 600,
                ...rise(jobs[i], 14),
              }}
            >
              {job}
            </span>
          ))}
          {/* All three need the same thing. */}
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginTop: 8,
              fontSize: 26,
              fontWeight: 700,
              color: 'var(--color-coach)',
              ...rise(you, 10),
            }}
          >
            <span
              style={{
                display: 'grid',
                placeItems: 'center',
                width: 40,
                height: 40,
                borderRadius: 999,
                background: 'var(--color-coach)',
                color: 'var(--color-ink)',
                fontSize: 18,
              }}
            >
              You
            </span>
            understand the code
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
}
