import { rise } from '../../courseIntro/scenes/sceneMotion';

/** A label on a scene, pointing at something beside it: its arrow end at (`x`, `y`), the label on `side`.
 *  `badge` is a small dark tag in it, like "CSS". */
export function SceneLabel({
  x,
  y,
  side,
  text,
  badge,
  p,
}: {
  x: number;
  y: number;
  side: 'left' | 'right';
  text: string;
  badge?: string;
  p: number;
}) {
  const left = side === 'left';
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        ...(left ? { right: `calc(100% - ${x}px)` } : { left: x }),
        transform: 'translateY(-50%)',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        flexDirection: left ? 'row' : 'row-reverse',
        whiteSpace: 'nowrap',
        fontFamily: 'var(--font-sans)',
        ...rise(p, 10),
      }}
    >
      <span
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '6px 14px',
          borderRadius: 999,
          background: 'var(--color-coach-pale)',
          border: '1.5px solid var(--color-coach)',
          fontSize: 20,
          fontWeight: 600,
          color: 'var(--color-ink)',
        }}
      >
        {badge && (
          <span
            style={{
              padding: '1px 8px',
              borderRadius: 6,
              background: 'var(--color-ink)',
              color: 'var(--color-paper)',
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            {badge}
          </span>
        )}
        {text}
      </span>
      <span style={{ fontSize: 24, color: 'var(--color-coach)', fontWeight: 700 }}>
        {left ? '→' : '←'}
      </span>
    </div>
  );
}
