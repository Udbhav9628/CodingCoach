import type { ReactNode } from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { MAKE_QUIZ_TEXT } from '@coding-coach/content';
import { rise, useArrive, type SceneProps } from '../../courseIntro/scenes/sceneMotion';
import { FileChips } from './FileChips';
import { MakeQuizDrawing, PAGE, PLAIN, plainLeading } from './MakeQuizDrawing';

// Beats: "this file", "This is HTML", "same words", "look at the heading", "goes around", "opening tag",
// "closing tag", "has a slash", "h1 means", "other two".

const CODE = { x: 40, w: 600 };
const ASIDE = { x: 680, w: 560 };
const LINE_H = 44;
/** Where each code line starts, from the top of the scene: room under the heading's line for the labels of its
 *  parts. The tip is long, so it wraps, as it would in an editor that wraps lines. */
const LINE_TOPS = [0, 124, 180].map((y) => PAGE.y + PAGE.bar + 54 + y);
const HEADING = MAKE_QUIZ_TEXT.findIndex((part) => part.tag === 'h1');

const lerp = (from: number, to: number, p: number) => from + (to - from) * p;
const fade = (p: number) => interpolate(p, [0, 1], [0, 1], { extrapolateRight: 'clamp' });

/** A tag that slides in beside the words from its own side, growing the line as it comes. `slash` lights
 *  the slash of a closing tag: the one thing that makes it different from the opening tag. */
function SlideTag({
  name,
  closing,
  p,
  slash = 0,
}: {
  name: string;
  closing?: boolean;
  p: number;
  slash?: number;
}) {
  return (
    <span
      style={{
        display: 'inline-block',
        overflow: 'hidden',
        verticalAlign: 'top',
        maxWidth: `${p * 4}em`,
        opacity: p,
        transform: `translateX(${(1 - p) * (closing ? 24 : -24)}px)`,
        color: 'var(--color-code-keyword)',
        whiteSpace: 'pre',
      }}
    >
      {'<'}
      {closing && (
        <span
          style={{
            display: 'inline-block',
            color: slash ? 'var(--color-coach)' : undefined,
            fontWeight: slash ? 700 : undefined,
            transform: `scale(${1 + slash * 0.35})`,
          }}
        >
          /
        </span>
      )}
      {name}
      {'>'}
    </span>
  );
}

/** A name for a piece of the line in focus: above it, or under it (`row` 1 or 2, clear of each other). */
function Named({
  label,
  p,
  place,
  children,
}: {
  label: string;
  p: number;
  place: 'above' | 1 | 2;
  children: ReactNode;
}) {
  const top = place === 'above' ? -30 : place === 1 ? LINE_H + 12 : LINE_H + 40;
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span
        style={{
          position: 'absolute',
          left: '50%',
          top,
          transform: `translateX(-50%) translateY(${(1 - p) * (place === 'above' ? 6 : -6)}px)`,
          opacity: p,
          fontFamily: 'var(--font-sans)',
          fontSize: 17,
          fontWeight: 600,
          whiteSpace: 'nowrap',
          color: 'var(--color-coach)',
        }}
      >
        {label}
      </span>
    </span>
  );
}

/** The plain page moves aside for the file it comes from. The file holds the same words, each joined to its
 *  words on the page. Then one line at a time: the tag pair closes around the words, its two tags are named,
 *  and the h1 line is joined to the big heading it makes. */
export function ThisIsHtmlScene({ beats }: SceneProps) {
  const open = useArrive(beats, 0);
  const named = useArrive(beats, 1);
  const linked = [useArrive(beats, 2), useArrive(beats, 2, 8), useArrive(beats, 2, 16)];
  const focus = useArrive(beats, 3);
  const headingTags = useArrive(beats, 4);
  const opening = useArrive(beats, 5);
  const closing = useArrive(beats, 6);
  const slash = useArrive(beats, 7);
  const h1 = useArrive(beats, 8);
  const others = useArrive(beats, 9);
  // The bracket and its middle label come with the tags; the side labels as each tag is named.
  const bracket = headingTags * (1 - others);

  const pageX = lerp(PAGE.x, ASIDE.x, open);
  // Where each line's words start on the plain page, halfway down the line.
  const pageY = (i: number) =>
    PAGE.y + PAGE.bar + PLAIN[i].y + (PLAIN[i].size * plainLeading(i)) / 2;
  const codeY = (i: number) => LINE_TOPS[i] + LINE_H / 2;

  return (
    <AbsoluteFill style={{ background: 'var(--color-ivory)' }}>
      <MakeQuizDrawing
        plain={1}
        noCss={1}
        rings={MAKE_QUIZ_TEXT.map((_, i) => (i === HEADING ? h1 : 0))}
        frame={{ x: pageX, w: lerp(PAGE.w, ASIDE.w, open) }}
      />
      <FileChips shown={1 - open} css={0} />

      <div
        style={{
          position: 'absolute',
          left: CODE.x,
          top: PAGE.y,
          width: CODE.w,
          height: PAGE.h,
          borderRadius: 16,
          overflow: 'hidden',
          background: 'var(--color-code-bg)',
          boxShadow: 'var(--shadow-panel)',
          ...rise(open, 30),
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            height: PAGE.bar,
            padding: '0 18px',
            borderBottom: '1px solid var(--color-code-line)',
            fontFamily: 'var(--font-mono)',
            fontSize: 16,
            color: 'var(--color-code-text)',
          }}
        >
          index.html
          <span
            style={{
              marginLeft: 'auto',
              padding: '3px 12px',
              borderRadius: 999,
              background: 'var(--color-coach)',
              color: 'var(--color-ink)',
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              ...rise(named, 8),
            }}
          >
            HTML
          </span>
        </div>
      </div>

      {MAKE_QUIZ_TEXT.map((part, i) => {
        const isHeading = i === HEADING;
        const tags = isHeading ? headingTags : others;
        // The other lines step back while the heading's line is in focus.
        const dim = isHeading ? 0 : focus * (1 - others);
        return (
          <div
            key={part.id}
            style={{
              position: 'absolute',
              left: CODE.x + 28,
              top: LINE_TOPS[i],
              minHeight: LINE_H,
              ...(isHeading
                ? { display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' as const }
                : { width: CODE.w - 56, paddingTop: 10 }),
              fontFamily: 'var(--font-mono)',
              fontSize: isHeading ? 26 : 17,
              color: 'var(--color-code-text)',
              opacity: open * (1 - dim * 0.7),
            }}
          >
            {isHeading ? (
              <span style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Named label="opening tag" p={opening * (1 - others)} place="above">
                  <SlideTag name={part.tag} p={tags} />
                </Named>
                <Named label="words" p={bracket} place={1}>
                  <span>{part.text}</span>
                </Named>
                <Named label="closing tag" p={closing * (1 - others)} place="above">
                  <Named label="↑ the slash" p={slash * (1 - others)} place={2}>
                    <SlideTag name={part.tag} closing p={tags} slash={slash * (1 - others)} />
                  </Named>
                </Named>
                {/* The bracket under the whole line: one pair, around the words. */}
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: LINE_H + 2,
                    height: 8,
                    border: '2px solid var(--color-coach)',
                    borderTop: 0,
                    borderRadius: '0 0 6px 6px',
                    opacity: bracket,
                  }}
                />
              </span>
            ) : (
              <>
                <SlideTag name={part.tag} p={tags} />
                <span>{part.text}</span>
                <SlideTag name={part.tag} closing p={tags} />
              </>
            )}
          </div>
        );
      })}

      {/* Each code line joined to its words on the page: the same words. The h1 line's turns gold when the
          coach says what h1 does. */}
      <svg
        width={1280}
        height={720}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: open }}
      >
        {MAKE_QUIZ_TEXT.map((part, i) => {
          const gold = i === HEADING ? h1 : 0;
          const x1 = CODE.x + CODE.w - 14;
          const x2 = pageX + 10;
          const y1 = codeY(i);
          const y2 = pageY(i);
          const length = Math.hypot(x2 - x1, y2 - y1);
          return (
            <g key={part.id} opacity={1 - (i === HEADING ? 0 : focus * (1 - others) * 0.7)}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={gold ? 'var(--color-coach)' : 'var(--color-muted)'}
                strokeWidth={lerp(2, 4, gold)}
                strokeLinecap="round"
                strokeDasharray={length}
                strokeDashoffset={length * (1 - fade(linked[i]))}
              />
              <circle cx={x1} cy={y1} r={5 * linked[i]} fill="var(--color-muted)" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
}
