import type { CSSProperties, ReactNode } from 'react';
import { MAKE_QUIZ_FORM_PIECES, MAKE_QUIZ_TEXT, QUIZME_COLORS } from '@coding-coach/content';
import { Marked } from '../../courseIntro/scenes/Marked';
import { rise } from '../../courseIntro/scenes/sceneMotion';
import { PAGE, SERIF } from './MakeQuizDrawing';

// The Make a quiz page with its form, drawn so it can go from plain HTML (the browser's defaults, what the
// learner builds) to the real QuizMe page (what CSS adds later) one piece at a time, every piece moving from its
// plain place to its styled one. Positions are from the top-left of the page's content, under the address bar, at
// the scene's size. Only what the learner builds is here: no app bar and no sample data.

const C = QUIZME_COLORS;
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

// The styled page is the real Make a quiz screen: every size below is the app's own CSS (quizmeApp.ts: .narrow,
// .page-title, .sub, .card, .form, .fld, .notes, .form__bar, .toggle, .btn), scaled by K to fit the scene's page.
const K = 0.9;
const px = (n: number) => n * K;
const FORM_W = px(820);
const FORM_X = (PAGE.w - FORM_W) / 2;
const INNER_X = FORM_X + px(10);
const INNER_W = FORM_W - px(20);
const HEADING_Y = px(24);
const SUB_Y = HEADING_Y + px(52 * 1.05 + 10);
const CARD_Y = SUB_Y + px(18 * 1.5 + 28);
const FIELDS_Y = CARD_Y + px(10);
const FIELD_W = (INNER_W - px(8)) / 2;
const NOTES_Y = FIELDS_Y + px(52 + 16);
const DIVIDER_Y = NOTES_Y + px(200 + 8);
const BAR_Y = DIVIDER_Y + px(1 + 8);
const CARD_H = BAR_Y + px(48 + 8 + 10) - CARD_Y;
// The picked count reads "10 questions", as the app writes it.
const TOGGLE = { x: INNER_X + px(12), y: BAR_Y + px(2), w: px(4 + 40 + 2 + 116 + 4), h: px(44) };
const COUNT_X = TOGGLE.x + TOGGLE.w + px(10);
const GENERATE_W = px(130);
const HINTS_Y = CARD_Y + CARD_H + px(13);

/** Where each field and button sits, plain and styled. */
const FIELD = [
  {
    label: { x: 24, y: 152 },
    plain: { x: 82, y: 146, w: 190, h: 34 },
    styled: { x: INNER_X, y: FIELDS_Y, w: FIELD_W, h: px(52) },
  },
  {
    label: { x: 288, y: 152 },
    plain: { x: 398, y: 146, w: 190, h: 34 },
    styled: { x: INNER_X + FIELD_W + px(8), y: FIELDS_Y, w: FIELD_W, h: px(52) },
  },
];
const NOTES = {
  plain: { x: 24, y: 198, w: 300, h: 70 },
  styled: { x: INNER_X + px(16), y: NOTES_Y, w: INNER_W - px(32), h: px(200) },
};
const BUTTONS = [
  {
    plain: { x: 340, y: 216, w: 38, h: 34 },
    styled: { x: TOGGLE.x + px(4), y: TOGGLE.y + px(4), w: px(40), h: px(36) },
  },
  {
    plain: { x: 388, y: 216, w: 48, h: 34 },
    styled: { x: TOGGLE.x + px(46), y: TOGGLE.y + px(4), w: px(116), h: px(36) },
  },
  {
    plain: { x: 446, y: 216, w: 140, h: 34 },
    styled: {
      x: INNER_X + INNER_W - px(8) - GENERATE_W,
      y: BAR_Y,
      w: GENERATE_W,
      h: px(48),
    },
  },
];
const CARD = { x: FORM_X, y: CARD_Y, w: FORM_W, h: CARD_H };
/** The browser's own colour for a placeholder: the app does not change it. */
const PLACEHOLDER = '#757575';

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
  // A spring only nears 1, and a browser draws any border above 0px as a full pixel: once a piece is almost
  // styled, it is styled, or the browser's grey outlines stay on the finished page.
  const s = (piece: Piece) => {
    const p = styled[piece] ?? 0;
    return p > 0.97 ? 1 : p;
  };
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
          styled={{ y: HEADING_Y, size: px(52) }}
          style={{
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: `${-0.045 * s('heading')}em`,
            color: mix('#000000', C.ink, s('heading')),
          }}
        >
          <Marked progress={marked}>{heading.text}</Marked>
        </Words>
        <Words
          p={s('sub')}
          plain={{ y: 92, size: 22 }}
          styled={{ y: SUB_Y, size: px(18) }}
          style={{ lineHeight: 1.5, color: mix('#000000', C.soft, s('sub')) }}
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
              borderRadius: px(24),
              background: '#ffffff',
              boxShadow:
                '0 0 0 1px rgba(0,0,0,.04), 0 2px 4px rgba(0,0,0,.03), 0 14px 36px rgba(0,0,0,.06)',
              opacity: s('fields'),
              transform: `scale(${0.96 + s('fields') * 0.04})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: INNER_X,
              top: DIVIDER_Y,
              width: INNER_W,
              height: 1,
              background: '#f0f0f0',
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
                    borderRadius: lerp(3, px(14), p),
                    border: `${lerp(2, 0, p)}px solid #767676`,
                    background: mix('#ffffff', C.fill, p),
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    left: lerp(f.label.x, f.styled.x + px(16), p),
                    top: lerp(f.label.y, f.styled.y + (f.styled.h - px(13) * 1.2) / 2, p),
                    fontFamily: p > 0.5 ? SANS : SERIF,
                    fontSize: lerp(22, px(13), p),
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
              boxSizing: 'border-box',
              padding: lerp(6, 0, s('notes')),
              borderRadius: lerp(3, 0, s('notes')),
              border: `${lerp(2, 0, s('notes'))}px solid #767676`,
              background: '#ffffff',
              fontFamily: s('notes') > 0.5 ? SANS : 'var(--font-mono)',
              fontSize: lerp(15, px(15), s('notes')),
              lineHeight: 1.7,
              color: PLACEHOLDER,
            }}
          >
            {notesHint}
          </div>

          {/* 5 and 10 sit in a grey pill once styled. */}
          <div
            style={{
              position: 'absolute',
              left: TOGGLE.x,
              top: TOGGLE.y,
              width: TOGGLE.w,
              height: TOGGLE.h,
              borderRadius: 999,
              background: C.fill,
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
                    : mix('#efefef', picked ? '#ffffff' : C.fill, p),
                  boxShadow: picked ? `0 1px 3px rgba(0,0,0,${0.12 * p})` : 'none',
                  color: go
                    ? mix('#000000', '#ffffff', p)
                    : mix('#000000', picked ? C.ink : C.muted, p),
                  fontFamily: SANS,
                  fontSize: lerp(20, px(go ? 15 : 14), p),
                  fontWeight: lerp(400, picked || go ? 500 : 400, p),
                  whiteSpace: 'nowrap',
                }}
              >
                {picked && p > 0.5 ? `${buttonLabels[i]} questions` : buttonLabels[i]}
              </div>
            );
          })}

          {/* The notes' length beside the toggle, as the app shows it while the box is empty. */}
          <span
            style={{
              position: 'absolute',
              left: COUNT_X,
              top: TOGGLE.y + TOGGLE.h / 2,
              transform: 'translateY(-50%)',
              fontFamily: 'var(--font-mono)',
              fontSize: px(13),
              color: C.muted,
              opacity: s('buttons'),
            }}
          >
            0 / 5,000
          </span>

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
          styled={{ y: HINTS_Y, size: px(13) }}
          style={{ color: mix('#000000', C.muted, s('hints')) }}
        >
          <Marked progress={marked}>{hints.text}</Marked>
        </Words>
      </div>
    </div>
  );
}
