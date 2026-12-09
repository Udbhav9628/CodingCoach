import { AbsoluteFill, interpolate } from 'remotion';
import { rise, useArrive, useBeatAge, type SceneProps } from './sceneMotion';

// Beat: "ask me", where the question starts to type itself. Drawn over the editor, on the editor's dark colours,
// so it reads as the learner asking the coach right there beside their code. It is a picture of asking, not the
// real ask box: it plays the same every time.

/** What a stuck beginner would type: what they see, in their own words, no technical terms. */
const QUESTION = 'My title is there, but it says "Give your quiz a title." Why?';
/** Characters typed per frame. */
const TYPE_SPEED = 2;
/** Frames between the last character and the question being sent. */
const SEND_AFTER = 12;

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** The learner's question typed into the coach's box, sent, and the coach starting to read their screen. */
export function AskCoachScene({ beats }: SceneProps) {
  const card = useArrive(beats, -1);
  const age = useBeatAge(beats, 0);
  const typed = age === null ? 0 : Math.min(QUESTION.length, Math.floor(age * TYPE_SPEED));
  const typedFor = Math.ceil(QUESTION.length / TYPE_SPEED);
  const sentAge = age === null ? null : age - typedFor - SEND_AFTER;
  const sent = sentAge === null ? 0 : interpolate(sentAge, [0, 10], [0, 1], clamp);
  const reading = sentAge === null ? 0 : interpolate(sentAge, [14, 26], [0, 1], clamp);
  const caretOn = Math.floor((age ?? 0) / 15) % 2 === 0;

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
          width: 860,
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
          padding: 32,
          borderRadius: 20,
          border: '1px solid var(--color-code-line)',
          background: 'var(--color-code-hover)',
          ...rise(card, 20),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 26 }}>
          <span
            style={{ width: 12, height: 12, borderRadius: 999, background: 'var(--color-coach)' }}
          />
          <b>Coach</b>
          <span style={{ color: 'var(--color-code-text-muted)' }}>Ask me anything</span>
        </div>

        {/* Sent: the question as a message, and the coach reading. */}
        <div style={{ minHeight: 150, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            style={{
              alignSelf: 'flex-end',
              maxWidth: '85%',
              padding: '14px 20px',
              borderRadius: '18px 18px 4px 18px',
              background: 'var(--color-code-bg)',
              fontSize: 26,
              lineHeight: 1.4,
              ...rise(sent, 16),
            }}
          >
            {QUESTION}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontSize: 24,
              color: 'var(--color-code-text-muted)',
              ...rise(reading, 10),
            }}
          >
            <span
              style={{ width: 10, height: 10, borderRadius: 999, background: 'var(--color-coach)' }}
            />
            Reading your code and your screen…
          </div>
        </div>

        {/* The box they type into, empty again once the question is sent. */}
        <div
          style={{
            minHeight: 74,
            padding: '18px 20px',
            borderRadius: 14,
            border: '1px solid var(--color-code-line)',
            background: 'var(--color-code-bg)',
            fontSize: 26,
            lineHeight: 1.4,
          }}
        >
          {sent > 0 ? (
            <span style={{ color: 'var(--color-code-text-muted)' }}>Ask about your code…</span>
          ) : (
            <>
              {QUESTION.slice(0, typed)}
              <span
                style={{
                  display: 'inline-block',
                  width: 2,
                  height: 30,
                  marginLeft: 2,
                  verticalAlign: 'text-bottom',
                  background: 'var(--color-coach)',
                  opacity: caretOn ? 1 : 0,
                }}
              />
            </>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
}
