import { AbsoluteFill } from 'remotion';
import { MAKE_QUIZ_FORM_PIECES, MAKE_QUIZ_WORDS } from '@coding-coach/content';
import { rise, useArrive, useBeatAge, type SceneProps } from './sceneMotion';

// Beats: "I explain" (the coach's cursor types its lines), "your turn" (the cursor becomes the learner's, who
// types theirs), "one piece" (the piece is reviewed). Drawn over the editor, on its dark colours, as a picture of
// one lesson: the coach writes first, then the learner does.

/** The lines each of them writes, in order. */
const COACH = [`<h1>${MAKE_QUIZ_WORDS.heading}</h1>`, `<p>${MAKE_QUIZ_WORDS.sub}</p>`];
const YOURS = [
  `<label>${MAKE_QUIZ_FORM_PIECES.fields[0]} <input></label>`,
  `<button>${MAKE_QUIZ_FORM_PIECES.generate}</button>`,
];
/** Characters typed per frame. */
const SPEED = 1.6;

/** How many characters of `lines` are typed `age` frames after their typing starts. */
const typedOf = (lines: string[], age: number | null) =>
  age === null ? 0 : Math.min(lines.join('').length, Math.floor(Math.max(0, age) * SPEED));

/** `lines` as far as `typed` characters reach, with who is typing marked at the end of the last one. */
function Lines({
  lines,
  typed,
  from,
  who,
  active,
}: {
  lines: string[];
  typed: number;
  from: number;
  who: 'Coach' | 'You';
  active: boolean;
}) {
  // Each line gets what is left of `typed` after the lines above it.
  const shown = lines.map((l, i) => {
    const before = lines.slice(0, i).reduce((n, above) => n + above.length, 0);
    return l.slice(0, Math.max(0, typed - before));
  });
  const last = shown.reduce((at, l, i) => (l ? i : at), 0);
  return (
    <>
      {shown.map((text, i) => (
        <div key={lines[i]} style={{ display: 'flex', gap: 28, minHeight: 44 }}>
          <span style={{ width: 28, textAlign: 'right', color: 'var(--color-code-text-muted)' }}>
            {from + i}
          </span>
          <span>
            {text}
            {active && i === last && (
              <span
                style={{
                  marginLeft: 6,
                  padding: '2px 10px',
                  borderRadius: 999,
                  fontFamily: 'var(--font-sans)',
                  fontSize: 18,
                  fontWeight: 700,
                  background: who === 'Coach' ? 'var(--color-coach)' : 'var(--color-code-text)',
                  color: 'var(--color-ink)',
                }}
              >
                {who}
              </span>
            )}
          </span>
        </div>
      ))}
    </>
  );
}

/** A lesson in one picture: the coach types the first lines, then it is the learner's turn, and the coach
 *  reviews what they wrote. */
export function LessonFlowScene({ beats }: SceneProps) {
  const card = useArrive(beats, -1);
  const coach = typedOf(COACH, useBeatAge(beats, 0));
  const yours = typedOf(YOURS, useBeatAge(beats, 1));
  const turn = useArrive(beats, 1);
  const reviewed = useArrive(beats, 2);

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
      <div
        style={{
          position: 'relative',
          width: 1060,
          padding: '28px 36px',
          borderRadius: 20,
          border: '1px solid var(--color-code-line)',
          background: 'var(--color-code-hover)',
          ...rise(card, 20),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22 }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 22 }}>index.html</span>
          <span style={{ flex: 1 }} />
          <span
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: turn > 0.5 ? 'var(--color-code-text)' : 'var(--color-coach)',
            }}
          >
            {turn > 0.5 ? 'Your turn' : 'I show you'}
          </span>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 26, lineHeight: 1.7 }}>
          <Lines lines={COACH} typed={coach} from={1} who="Coach" active={turn < 0.5} />
          <Lines lines={YOURS} typed={yours} from={3} who="You" active={turn >= 0.5} />
        </div>
        <span
          style={{
            position: 'absolute',
            right: 32,
            bottom: 28,
            padding: '8px 18px',
            borderRadius: 999,
            border: '2px solid var(--color-coach)',
            fontSize: 22,
            fontWeight: 700,
            color: 'var(--color-coach)',
            ...rise(reviewed, 12),
          }}
        >
          Reviewed by your coach ✓
        </span>
      </div>
    </AbsoluteFill>
  );
}
