import { AbsoluteFill } from 'remotion';
import { rise, sceneText, useArrive, type SceneProps } from '../../courseIntro/scenes/sceneMotion';

// Beats: "own file" (the rules lift out of the style tag and move into a file called styles.css, and the empty
// style tag goes), "link tag" (a link tag appears in the head where it was, pointing at styles.css), "void tag"
// (the link tag is named: one tag, nothing inside).

const RULES = 'h1 { color: orange; }\np { color: grey; }\n.note { font-size: 14px; }';
const PAGE_CARD = { x: 110, y: 120, w: 500, h: 380 };
const FILE_CARD = { x: 690, y: 120, w: 480, h: 380 };
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const card = (box: typeof PAGE_CARD) =>
  ({
    position: 'absolute',
    left: box.x,
    top: box.y,
    width: box.w,
    height: box.h,
    borderRadius: 20,
    background: 'var(--color-code-bg)',
    boxShadow: 'var(--shadow-panel)',
  }) as const;

const title = {
  position: 'absolute',
  top: -40,
  left: 6,
  fontFamily: 'var(--font-mono)',
  fontSize: 22,
  color: 'var(--color-ink)',
} as const;

export function MoveToFileScene({ beats }: SceneProps) {
  const move = useArrive(beats, 0);
  const link = useArrive(beats, 1);
  const named = useArrive(beats, 2);
  const code = {
    fontFamily: 'var(--font-mono)',
    fontSize: 22,
    lineHeight: 1.6,
    color: 'var(--color-code-text)',
    whiteSpace: 'pre',
  } as const;

  return (
    <AbsoluteFill style={{ ...sceneText, background: 'var(--color-ivory)' }}>
      <div style={card(PAGE_CARD)}>
        <span style={title}>practice.html</span>
        <div style={{ ...code, position: 'absolute', left: 28, top: 28 }}>{'<head>'}</div>
        <div style={{ ...code, position: 'absolute', left: 52, top: 64, opacity: 1 - move }}>
          {'<style>'}
        </div>
        <div style={{ ...code, position: 'absolute', left: 52, top: 236, opacity: 1 - move }}>
          {'</style>'}
        </div>
        <div style={{ ...code, position: 'absolute', left: 52, top: 64, ...rise(link, 10) }}>
          <span
            style={{
              borderRadius: 6,
              padding: '0 4px',
              background: `color-mix(in srgb, var(--color-coach) ${named * 28}%, transparent)`,
            }}
          >
            {'<link href="styles.css">'}
          </span>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 52,
            top: 112,
            ...rise(named, 8),
            fontSize: 20,
            fontWeight: 600,
            color: 'var(--color-coach)',
          }}
        >
          a void tag: one tag, nothing inside
        </div>
        <div style={{ ...code, position: 'absolute', left: 28, top: 300 }}>{'</head>'}</div>
      </div>

      <div style={{ ...card(FILE_CARD), ...rise(move, 16) }}>
        <span style={title}>styles.css</span>
      </div>

      {/* The rules, moving from inside the style tag into the file. */}
      <div
        style={{
          ...code,
          position: 'absolute',
          left: lerp(PAGE_CARD.x + 76, FILE_CARD.x + 28, move),
          top: lerp(PAGE_CARD.y + 100, FILE_CARD.y + 28, move),
        }}
      >
        {RULES}
      </div>

      {/* The link points at the file. */}
      <div
        style={{
          position: 'absolute',
          left: PAGE_CARD.x + PAGE_CARD.w + 6,
          top: PAGE_CARD.y + 78,
          width: FILE_CARD.x - PAGE_CARD.x - PAGE_CARD.w - 12,
          borderTop: '3px dashed var(--color-coach)',
          opacity: link,
        }}
      />
    </AbsoluteFill>
  );
}
