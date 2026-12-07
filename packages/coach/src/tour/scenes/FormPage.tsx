import type { CSSProperties, ReactNode } from 'react';
import { MAKE_QUIZ_FORM_PIECES, MAKE_QUIZ_TEXT, QUIZME_COLORS } from '@coding-coach/content';
import { Marked } from '../../courseIntro/scenes/Marked';
import { rise } from '../../courseIntro/scenes/sceneMotion';
import { PAGE } from './MakeQuizDrawing';

// The Make a quiz page with its form, drawn so it can go from plain HTML (the browser's defaults, what the
// learner builds) to QuizMe's look (what CSS adds later) one piece at a time, every piece moving from its plain
// place to its styled one. Positions are from the top-left of the page's content, under the address bar, at
// the scene's size. Only what the learner builds is here: no app bar and no sample data.

const C = QUIZME_COLORS;
const SERIF = "'Times New Roman', Times, serif";
const SANS = 'var(--font-sans)';
const MIDDLE = PAGE.w / 2;

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const mix = (from: string, to: string, p: number) =>
  `color-mix(in srgb, ${to} ${p * 100}%, ${from})`;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
const at = (plain: Box, styled: Box, p: number): Box => ({
  x: lerp(plain.x, styled.x, p),
  y: lerp(plain.y, styled.y, p),
  w: lerp(plain.w, styled.w, p),
  h: lerp(plain.h, styled.h, p),
});

/** The pieces, in the order CSS reaches them. */
export const STYLE_ORDER = ['heading', 'sub', 'fields', 'notes', 'buttons', 'hints'] as const;
type Piece = (typeof STYLE_ORDER)[number];

/** Where each field and button sits, plain and styled. */
const FIELD = [
  {
    label: { x: 24, y: 152 },
    plain: { x: 82, y: 146, w: 190, h: 34 },
    styled: { x: 200, y: 146, w: 256, h: 42 },
  },
  {
    label: { x: 288, y: 152 },
    plain: { x: 398, y: 146, w: 190, h: 34 },
    styled: { x: 464, y: 146, w: 256, h: 42 },
  },
];
const NOTES = {
  plain: { x: 24, y: 198, w: 300, h: 70 },
  styled: { x: 200, y: 196, w: 520, h: 176 },
};
const BUTTONS = [
  { plain: { x: 340, y: 216, w: 38, h: 34 }, styled: { x: 206, y: 394, w: 30, h: 28 } },
  { plain: { x: 388, y: 216, w: 48, h: 34 }, styled: { x: 238, y: 394, w: 96, h: 28 } },
  { plain: { x: 446, y: 216, w: 140, h: 34 }, styled: { x: 610, y: 390, w: 110, h: 36 } },
];
const CARD = { x: 190, y: 136, w: 540, h: 300 };

interface FormPageProps {
  /** How far in the page is. */
  page: number;
  /** The marker under the words already there. */
  marked?: number;
  /** How far the page has opened for the form, and how far the form is in. */
  form: number;
  shown: number;
  /** A ring on each field (title, name, notes) and each button (5, 10, Generate). */
  fieldRings?: number[];
  buttonRings?: number[];
  /** How far CSS has styled each piece, by STYLE_ORDER. */
  styled?: Partial<Record<Piece, number>>;
  /** What the address bar says. */
  address?: string;
}

/** A gold ring around `b`, `p` of the way in. */
function Ring({ b, p }: { b: Box; p: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: b.x - 7,
        top: b.y - 7,
        width: b.w + 14,
        height: b.h + 14,
        borderRadius: 10,
        border: '3px solid var(--color-coach)',
        opacity: p,
        transform: `scale(${1.08 - p * 0.08})`,
      }}
    />
  );
}

/** A line of words that moves from the left edge (plain) to the middle (styled). */
function Words({
  p,
  plain,
  styled,
  children,
  style,
}: {
  p: number;
  plain: { y: number; size: number };
  styled: { y: number; size: number };
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        left: lerp(24, MIDDLE, p),
        top: lerp(plain.y, styled.y, p),
        transform: `translateX(${-50 * p}%)`,
        whiteSpace: 'nowrap',
        fontSize: lerp(plain.size, styled.size, p),
        fontFamily: p > 0.5 ? SANS : SERIF,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function FormPage({
  page,
  marked = 0,
  form,
  shown,
  fieldRings = [],
  buttonRings = [],
  styled = {},
  address = 'index.html',
}: FormPageProps) {
  const [heading, sub, hints] = MAKE_QUIZ_TEXT;
  const { fields, notesHint, counts, generate } = MAKE_QUIZ_FORM_PIECES;
  const s = (piece: Piece) => styled[piece] ?? 0;
  const hintsY = lerp(152, 300, form);
  const notes = at(NOTES.plain, NOTES.styled, s('notes'));
  const buttonLabels = [...counts.map(String), generate];

  return (
    <div
      style={{
        position: 'absolute',
        left: PAGE.x,
        top: PAGE.y,
        width: PAGE.w,
        height: PAGE.h,
        borderRadius: 16,
        overflow: 'hidden',
        background: 'var(--color-paper)',
        border: '1px solid var(--color-line)',
        boxShadow: 'var(--shadow-panel)',
        ...rise(page, 20),
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          height: PAGE.bar,
          padding: '0 16px',
          borderBottom: '1px solid var(--color-line)',
          background: 'var(--color-subtle)',
          fontFamily: SANS,
        }}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{ width: 11, height: 11, borderRadius: 999, background: 'var(--color-line)' }}
          />
        ))}
        <span
          style={{
            marginLeft: 16,
            padding: '4px 14px',
            borderRadius: 999,
            background: 'var(--color-paper)',
            fontSize: 14,
            color: 'var(--color-muted)',
          }}
        >
          {address}
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          top: PAGE.bar,
          // The page's grey is CSS too: the first thing it changes.
          background: mix('#ffffff', C.bg, s('heading')),
          color: '#000000',
        }}
      >
        <Words
          p={s('heading')}
          plain={{ y: 22, size: 44 }}
          styled={{ y: 40, size: 40 }}
          style={{
            fontWeight: 700,
            letterSpacing: `${-0.045 * s('heading')}em`,
            color: mix('#000000', C.ink, s('heading')),
          }}
        >
          <Marked progress={marked}>{heading.text}</Marked>
        </Words>
        <Words
          p={s('sub')}
          plain={{ y: 92, size: 22 }}
          styled={{ y: 100, size: 17 }}
          style={{ color: mix('#000000', C.soft, s('sub')) }}
        >
          <Marked progress={marked}>{sub.text}</Marked>
        </Words>

        {/* The form: a card around it arrives with the fields' CSS. */}
        <div style={{ position: 'absolute', inset: 0, opacity: shown, ...rise(shown, 14) }}>
          <div
            style={{
              position: 'absolute',
              left: CARD.x,
              top: CARD.y,
              width: CARD.w,
              height: CARD.h,
              borderRadius: 16,
              background: 'var(--color-paper)',
              border: `1px solid ${C.line}`,
              opacity: s('fields'),
              transform: `scale(${0.96 + s('fields') * 0.04})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 200,
              top: 382,
              width: 520,
              height: 1,
              background: C.line,
              opacity: s('buttons'),
            }}
          />

          {FIELD.map((f, i) => {
            const p = s('fields');
            const b = at(f.plain, f.styled, p);
            return (
              <div key={fields[i]}>
                <div
                  style={{
                    position: 'absolute',
                    left: b.x,
                    top: b.y,
                    width: b.w,
                    height: b.h,
                    borderRadius: lerp(3, 10, p),
                    border: `${lerp(2, 0, p)}px solid #767676`,
                    background: mix('#ffffff', C.bg, p),
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    left: lerp(f.label.x, f.styled.x + 12, p),
                    top: lerp(f.label.y, f.styled.y + 12, p),
                    fontFamily: p > 0.5 ? SANS : SERIF,
                    fontSize: lerp(22, 14, p),
                    color: mix('#000000', C.muted, p),
                  }}
                >
                  {fields[i]}
                </span>
              </div>
            );
          })}

          <div
            style={{
              position: 'absolute',
              left: notes.x,
              top: notes.y,
              width: notes.w,
              height: notes.h,
              padding: lerp(6, 12, s('notes')),
              borderRadius: lerp(3, 10, s('notes')),
              border: `${lerp(2, 0, s('notes'))}px solid #767676`,
              background: 'var(--color-paper)',
              fontFamily: s('notes') > 0.5 ? SANS : 'var(--font-mono)',
              fontSize: lerp(15, 14, s('notes')),
              color: C.faint,
            }}
          >
            {notesHint}
          </div>

          {/* 5 and 10 sit in a grey pill once styled. */}
          <div
            style={{
              position: 'absolute',
              left: 202,
              top: 390,
              width: 136,
              height: 36,
              borderRadius: 999,
              background: C.bg,
              opacity: s('buttons'),
            }}
          />
          {BUTTONS.map((btn, i) => {
            const p = s('buttons');
            const b = at(btn.plain, btn.styled, p);
            const go = i === BUTTONS.length - 1;
            const picked = i === 1;
            return (
              <div
                key={buttonLabels[i]}
                style={{
                  position: 'absolute',
                  left: b.x,
                  top: b.y,
                  width: b.w,
                  height: b.h,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: lerp(4, 999, p),
                  border: `${lerp(2, 0, p)}px solid #767676`,
                  background: go
                    ? mix('#efefef', C.ink, p)
                    : mix('#efefef', picked ? '#ffffff' : C.bg, p),
                  color: go ? mix('#000000', '#ffffff', p) : mix('#000000', C.ink, p),
                  fontFamily: SANS,
                  fontSize: lerp(20, 14, p),
                  fontWeight: lerp(400, 600, p),
                  whiteSpace: 'nowrap',
                }}
              >
                {picked && p > 0.5 ? `${buttonLabels[i]} questions` : buttonLabels[i]}
              </div>
            );
          })}

          {FIELD.map((f, i) => (
            <Ring key={i} b={at(f.plain, f.styled, s('fields'))} p={fieldRings[i] ?? 0} />
          ))}
          <Ring b={notes} p={fieldRings[2] ?? 0} />
          {BUTTONS.map((btn, i) => (
            <Ring key={i} b={at(btn.plain, btn.styled, s('buttons'))} p={buttonRings[i] ?? 0} />
          ))}
        </div>

        <Words
          p={s('hints')}
          plain={{ y: hintsY, size: 22 }}
          styled={{ y: 452, size: 13 }}
          style={{ color: mix('#000000', C.muted, s('hints')) }}
        >
          <Marked progress={marked}>{hints.text}</Marked>
        </Words>
      </div>
    </div>
  );
}
