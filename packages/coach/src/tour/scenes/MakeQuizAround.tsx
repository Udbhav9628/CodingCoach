import type { CSSProperties } from 'react';
import { QUIZME_COLORS, QUIZME_SAMPLE } from '@coding-coach/content';

// The rest of QuizMe's Make a quiz page around its words, as the app lays it out on a laptop: the top bar and
// the form between the words. Drawn at the size the words have on the whole page (MakeQuizDrawing's IN_PAGE),
// from the top-left of the page's content.

const FORM = { x: 200, y: 142, w: 520, h: 256 };

const grey: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  borderRadius: 10,
  background: QUIZME_COLORS.bg,
  color: QUIZME_COLORS.muted,
};

/** The page around the words, at `shown` strength: it fades as the words lift out. */
export function MakeQuizAround({ shown }: { shown: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity: shown,
        fontFamily: 'var(--font-sans)',
        color: QUIZME_COLORS.ink,
        fontSize: 11,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 24,
          right: 24,
          top: 10,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.02em' }}>
          quizme
          <span style={{ color: QUIZME_COLORS.accent }}>•</span>
        </span>
        <span
          style={{
            margin: '0 auto',
            padding: '4px 10px',
            borderRadius: 999,
            background: 'var(--color-paper)',
            border: `1px solid ${QUIZME_COLORS.line}`,
            fontFamily: 'var(--font-mono)',
            color: QUIZME_COLORS.muted,
          }}
        >
          Step 1 of 2
        </span>
        <span style={{ color: QUIZME_COLORS.muted, fontSize: 12 }}>Try a sample</span>
        <span
          style={{
            padding: '6px 12px',
            borderRadius: 999,
            background: QUIZME_COLORS.ink,
            color: 'var(--color-paper)',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          Make a quiz
        </span>
      </div>

      {/* The form: the words lift out from above and under it. */}
      <div
        style={{
          position: 'absolute',
          left: FORM.x,
          top: FORM.y,
          width: FORM.w,
          height: FORM.h,
          padding: 8,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          borderRadius: 16,
          background: 'var(--color-paper)',
          border: `1px solid ${QUIZME_COLORS.line}`,
        }}
      >
        <div style={{ display: 'flex', gap: 6 }}>
          {[
            ['Title', QUIZME_SAMPLE.title],
            ['Your name', QUIZME_SAMPLE.maker],
          ].map(([label, value]) => (
            <span key={label} style={{ ...grey, flex: 1, height: 30, padding: '0 10px' }}>
              {label}
              <b style={{ color: QUIZME_COLORS.ink, fontWeight: 600 }}>{value}</b>
            </span>
          ))}
        </div>
        <div style={{ flex: 1, padding: '6px 10px', color: QUIZME_COLORS.faint }}>
          Paste one unit of notes here
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            paddingTop: 6,
            borderTop: `1px solid ${QUIZME_COLORS.line}`,
          }}
        >
          <span style={{ ...grey, gap: 2, padding: 2, borderRadius: 999 }}>
            <span style={{ padding: '4px 8px' }}>5</span>
            <span
              style={{
                padding: '4px 8px',
                borderRadius: 999,
                background: 'var(--color-paper)',
                color: QUIZME_COLORS.ink,
                fontWeight: 600,
              }}
            >
              10 questions
            </span>
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', color: QUIZME_COLORS.muted }}>
            0 / 5,000
          </span>
          <span
            style={{
              marginLeft: 'auto',
              padding: '7px 14px',
              borderRadius: 999,
              background: QUIZME_COLORS.ink,
              color: 'var(--color-paper)',
              fontWeight: 600,
            }}
          >
            Generate →
          </span>
        </div>
      </div>
    </div>
  );
}
