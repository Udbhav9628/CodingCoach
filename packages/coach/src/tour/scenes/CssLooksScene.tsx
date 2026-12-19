import { AbsoluteFill } from 'remotion';
import { rise, sceneText, useArrive, type SceneProps } from '../../courseIntro/scenes/sceneMotion';

// Beats: "colour" (the heading turns orange), "size" (it grows), "place" (it moves to the middle). The same
// Hello World heading the coach just made, on a plain page, changing one way at a time as each word is said, with
// the word lit in a row under the page. Nothing is typed: this is what CSS does, before how.

const SERIF = 'Times New Roman, Times, serif';
const PAGE = { x: 240, y: 70, w: 800, h: 400 };

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const mix = (from: string, to: string, p: number) =>
  `color-mix(in srgb, ${to} ${p * 100}%, ${from})`;

export function CssLooksScene({ beats }: SceneProps) {
  const page = useArrive(beats, -1);
  const colour = useArrive(beats, 0);
  const size = useArrive(beats, 1);
  const place = useArrive(beats, 2);
  const words = [
    { name: 'colour', p: colour },
    { name: 'size', p: size },
    { name: 'place', p: place },
  ];

  return (
    <AbsoluteFill style={{ ...sceneText, background: 'var(--color-ivory)' }}>
      <div
        style={{
          position: 'absolute',
          left: PAGE.x,
          top: PAGE.y,
          width: PAGE.w,
          height: PAGE.h,
          borderRadius: 16,
          overflow: 'hidden',
          background: '#ffffff',
          border: '1px solid var(--color-line)',
          boxShadow: 'var(--shadow-panel)',
          ...rise(page, 20),
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 40,
            left: lerp(32, PAGE.w / 2, place),
            transform: `translateX(${-50 * place}%)`,
            whiteSpace: 'nowrap',
            fontFamily: SERIF,
            fontWeight: 700,
            fontSize: lerp(44, 76, size),
            color: mix('#000000', '#ffa500', colour),
          }}
        >
          Hello World
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: PAGE.y + PAGE.h + 40,
          display: 'flex',
          justifyContent: 'center',
          gap: 28,
        }}
      >
        {words.map((w) => (
          <span
            key={w.name}
            style={{
              ...rise(w.p, 12),
              padding: '10px 26px',
              borderRadius: 999,
              background: 'var(--color-coach-pale)',
              border: '1.5px solid var(--color-coach)',
              fontSize: 28,
              fontWeight: 600,
            }}
          >
            {w.name}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
}
