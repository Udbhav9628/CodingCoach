import { COURSE_PARTS } from '@coding-coach/content';
import { rise } from './sceneMotion';

/** The four parts as a stack of layers, front end on top. `shown` is how far each layer has arrived. */
export function PartsStack({
  shown,
  lit,
  note,
  width = 560,
}: {
  shown: number[];
  /** A part to mark, with `note` beside it ("You start here"). */
  lit?: number;
  note?: { text: string; progress: number };
  width?: number;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width }}>
      {COURSE_PARTS.map((part, i) => {
        const p = shown[i] ?? 0;
        const isLit = lit === i;
        return (
          <div
            key={part.name}
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              padding: '18px 22px',
              borderRadius: 14,
              background: isLit ? 'var(--color-butter-pale)' : 'var(--color-paper)',
              border: `1px solid ${isLit ? 'var(--color-coach)' : 'var(--color-line)'}`,
              boxShadow: 'var(--shadow-panel)',
              opacity: p,
              transform: `translateY(${(1 - p) * -30}px) scale(${0.96 + p * 0.04})`,
            }}
          >
            <span
              style={{
                display: 'grid',
                placeItems: 'center',
                width: 40,
                height: 40,
                flexShrink: 0,
                borderRadius: 999,
                background: 'var(--color-ink)',
                color: 'var(--color-paper)',
                fontSize: 18,
                fontWeight: 700,
              }}
            >
              {i + 1}
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={{ fontSize: 26, fontWeight: 700, color: 'var(--color-ink)' }}>
                {part.name}
              </span>
              <span style={{ fontSize: 17, color: 'var(--color-secondary)' }}>{part.what}</span>
            </span>
            <span
              style={{
                marginLeft: 'auto',
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                color: 'var(--color-muted)',
                textAlign: 'right',
                maxWidth: 170,
              }}
            >
              {part.tools}
            </span>
            {/* Above the layer, so it never runs into whatever stands beside the stack. */}
            {isLit && note && (
              <span
                style={{
                  position: 'absolute',
                  right: 16,
                  bottom: '100%',
                  marginBottom: 6,
                  whiteSpace: 'nowrap',
                  fontFamily: 'var(--font-hand)',
                  fontSize: 30,
                  color: 'var(--color-ink)',
                  ...rise(note.progress, 12),
                }}
              >
                {note.text} ↓
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
