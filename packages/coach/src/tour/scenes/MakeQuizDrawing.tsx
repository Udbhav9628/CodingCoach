import type { ReactNode } from 'react';
import { MAKE_QUIZ_TEXT, QUIZME_COLORS, QUIZME_DOMAIN } from '@coding-coach/content';
import { Marked } from '../../courseIntro/scenes/Marked';
import { MakeQuizAround } from './MakeQuizAround';
import { SceneLabel, type SceneLabelProps } from './SceneLabel';

// QuizMe's Make a quiz page in a browser, drawn so its words can lift out of the page and then lose their CSS
// without anything jumping: each line slides from its place on the page, to the middle, to where the browser
// puts it on a plain page. Sizes are the scene's (1280 by 720), not the app's. Inside the page, positions are
// from the top-left of the page's content, under the address bar.

/** The browser's own font, for a page drawn before any CSS. */
export const SERIF = "'Times New Roman', Times, serif";

export const PAGE = { x: 180, y: 40, w: 920, h: 560, bar: 44 };

interface Spot {
  y: number;
  size: number;
}
/** Each line on the whole page, above and under the form: heading, the line under it, the tip. */
const IN_PAGE: Spot[] = [
  { y: 66, size: 36 },
  { y: 112, size: 14 },
  { y: 414, size: 11 },
];
/** Each line lifted out, without the form between them: large enough to read. */
const STYLED: Spot[] = [
  { y: 120, size: 60 },
  { y: 205, size: 22 },
  { y: 300, size: 16 },
];
/** Where the browser puts each line with no CSS: its defaults (8px margins, a 2em h1) drawn a quarter as
 *  large again, so they read at the scene's size, from the page's left edge. */
export const PLAIN: (Spot & { x: number })[] = [
  { x: 10, y: 27, size: 40 },
  { x: 10, y: 102, size: 20 },
  { x: 10, y: 150, size: 20 },
];
/** Line height of each line, styled and plain. */
const LEADING = [
  { styled: 1.05, plain: 1.2 },
  { styled: 1.4, plain: 1.4 },
  { styled: 1.4, plain: 1.4 },
];
export const plainLeading = (i: number) => LEADING[i].plain;

/** Each line's colour on the page, going to the browser's black. */
const COLORS = [QUIZME_COLORS.ink, QUIZME_COLORS.soft, QUIZME_COLORS.muted];

const lerp = (from: number, to: number, p: number) => from + (to - from) * p;

/** `color`, `p` of the way from `to`. */
const mix = (color: string, p: number, to: string) =>
  `color-mix(in srgb, ${color} ${p * 100}%, ${to})`;

/** A coach ring around a line, `p` of the way in. */
function Ring({ p, children }: { p: number; children: ReactNode }) {
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span
        style={{
          position: 'absolute',
          inset: -10,
          border: '3px solid var(--color-coach)',
          borderRadius: 14,
          opacity: p,
          transform: `scale(${1.06 - p * 0.06})`,
        }}
      />
    </span>
  );
}

interface MakeQuizDrawingProps {
  /** 0 is the whole Make a quiz page; 1 is its words alone, in the middle of the page. */
  lift?: number;
  /** 0 is the words with their CSS; 1 is the same words with the browser's defaults. */
  plain?: number;
  /** A ring around each line, by its index. */
  rings?: number[];
  /** The marker under every word. */
  marked?: number;
  /** "No CSS" in the address bar. */
  noCss?: number;
  /** Where the browser sits across the scene, when it moves aside. */
  frame?: { x: number; w: number };
  /** Labels on the lines, by the index of the line each names. */
  labels?: (SceneLabelProps & { line: number })[];
}

/** The Make a quiz page, or its words alone: the heading, the line under it, the tip. */
export function MakeQuizDrawing({
  lift = 1,
  plain = 0,
  rings = [],
  marked = 0,
  noCss = 0,
  frame,
  labels = [],
}: MakeQuizDrawingProps) {
  const styled = 1 - plain;
  // The type switches to the browser's own halfway through, while the lines are on the move.
  const serif = plain > 0.5;
  const width = frame?.w ?? PAGE.w;

  return (
    <div
      style={{
        position: 'absolute',
        left: frame?.x ?? PAGE.x,
        top: PAGE.y,
        width,
        height: PAGE.h,
        borderRadius: 16,
        background: 'var(--color-paper)',
        border: '1px solid var(--color-line)',
        boxShadow: 'var(--shadow-panel)',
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
          borderRadius: '16px 16px 0 0',
          background: 'var(--color-subtle)',
          fontFamily: 'var(--font-sans)',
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
          {QUIZME_DOMAIN}/create
        </span>
        <span
          style={{
            marginLeft: 'auto',
            padding: '4px 12px',
            borderRadius: 999,
            border: '1px solid var(--color-ink)',
            fontSize: 14,
            fontWeight: 600,
            color: 'var(--color-ink)',
            opacity: noCss,
          }}
        >
          No CSS
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          top: PAGE.bar,
          borderRadius: '0 0 16px 16px',
          // The page's grey is CSS too: with no CSS, the browser's page is white.
          background: mix(QUIZME_COLORS.bg, styled, 'var(--color-paper)'),
        }}
      >
        <MakeQuizAround shown={1 - lift} />

        {MAKE_QUIZ_TEXT.map((part, i) => {
          const isHeading = part.tag === 'h1';
          const lifted = {
            y: lerp(IN_PAGE[i].y, STYLED[i].y, lift),
            size: lerp(IN_PAGE[i].size, STYLED[i].size, lift),
          };
          const to = PLAIN[i];
          return (
            <div
              key={part.id}
              style={{
                position: 'absolute',
                // Centred on the page with CSS; at the left edge without it.
                left: lerp(width / 2, to.x, plain),
                top: lerp(lifted.y, to.y, plain),
                transform: `translateX(${-50 * styled}%)`,
                // Without CSS a long line wraps at the page's edge, as a browser's does.
                ...(serif
                  ? { width: width - to.x * 2, whiteSpace: 'normal' as const }
                  : { whiteSpace: 'nowrap' as const }),
                fontSize: lerp(lifted.size, to.size, plain),
                lineHeight: lerp(LEADING[i].styled, LEADING[i].plain, plain),
                letterSpacing: isHeading ? `${-0.045 * styled}em` : 0,
                fontWeight: isHeading ? 700 : 400,
                fontFamily: serif ? SERIF : 'var(--font-sans)',
                color: mix(COLORS[i], styled, QUIZME_COLORS.ink),
              }}
            >
              <Ring p={rings[i] ?? 0}>
                <Marked progress={marked}>{part.text}</Marked>
                {labels
                  .filter((label) => label.line === i)
                  .map(({ line, ...label }) => (
                    <SceneLabel key={`${line}-${label.text}`} {...label} />
                  ))}
              </Ring>
            </div>
          );
        })}
      </div>
    </div>
  );
}
