import { rise } from '../../courseIntro/scenes/sceneMotion';

export interface SceneLabelProps {
  side: 'left' | 'right';
  text: string;
  /** A small dark tag in the label, like "CSS". */
  badge?: string;
  p: number;
}

/** A label pointing at the thing it is placed inside, from `side`: its arrow just clear of the thing's edge, its
 *  middle level with the thing's middle. Placed inside what it names rather than at worked-out coordinates, so
 *  it points at the words exactly however wide they set. */
export function SceneLabel({ side, text, badge, p }: SceneLabelProps) {
  const left = side === 'left';
  return (
    // The centring and the rise are on separate boxes: one transform would replace the other.
    <span
      style={{
        position: 'absolute',
        top: '50%',
        ...(left ? { right: 'calc(100% + 18px)' } : { left: 'calc(100% + 18px)' }),
        transform: 'translateY(-50%)',
        whiteSpace: 'nowrap',
        fontFamily: 'var(--font-sans)',
        letterSpacing: 'normal',
        lineHeight: 'normal',
      }}
    >
      <span
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexDirection: left ? 'row' : 'row-reverse',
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
      </span>
    </span>
  );
}
