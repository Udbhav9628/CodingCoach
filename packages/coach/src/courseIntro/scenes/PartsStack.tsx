import { COURSE_PARTS } from '@coding-coach/content';
import { PartIcon } from './PartIcons';
import { rise } from './sceneMotion';

/** The four parts as a stack of layers, front end on top. `shown` is how far each layer has arrived. Each row
 *  has a picture, the question the part answers, and the tools a learner will use for it. */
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
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '0 22px',
          fontSize: 14,
          fontWeight: 600,
          color: 'var(--color-muted)',
          textTransform: 'uppercase',
          letterSpacing: 1,
        }}
      >
        <span>Part</span>
        <span>Tools you&apos;ll learn</span>
      </div>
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
              padding: '16px 22px',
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
                width: 52,
                height: 52,
                flexShrink: 0,
                borderRadius: 999,
                background: 'var(--color-ink)',
                color: 'var(--color-paper)',
              }}
            >
              <PartIcon index={i} />
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={{ fontSize: 26, fontWeight: 700, color: 'var(--color-ink)' }}>
                <span style={{ color: 'var(--color-muted)', fontWeight: 600, marginRight: 10 }}>
                  {i + 1}
                </span>
                {part.name}
              </span>
              <span style={{ fontSize: 18, color: 'var(--color-secondary)' }}>{part.what}</span>
            </span>
            <span
              style={{
                marginLeft: 'auto',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'flex-end',
                gap: 6,
                maxWidth: 230,
              }}
            >
              {part.tools.map((tool) => (
                <span
                  key={tool}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 999,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 14,
                    color: 'var(--color-ink)',
                    background: 'var(--color-subtle)',
                  }}
                >
                  {tool}
                </span>
              ))}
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
