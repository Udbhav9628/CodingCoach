import { COURSE_PARTS } from '@coding-coach/content';
import { PartIcon } from './PartIcon';
import { rise } from './sceneMotion';

/** The four parts as a stack of slim layers, front end on top: a picture, the name, and what the part does.
 *  `shown` is how far each layer has arrived. The tools were shown with the four parts earlier, so they are
 *  left out here, where the stack shares the screen with other things. */
export function PartsStack({
  shown,
  lit,
  note,
  width = 480,
}: {
  shown: number[];
  /** A part to mark, with `note` ("Lesson 1 starts here") at the end of its row. */
  lit?: number;
  note?: { text: string; progress: number };
  width?: number;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width }}>
      {COURSE_PARTS.map((part, i) => {
        const p = shown[i] ?? 0;
        const isLit = lit === i;
        return (
          <div
            key={part.name}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '12px 18px',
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
                width: 44,
                height: 44,
                flexShrink: 0,
                borderRadius: 999,
                background: 'var(--color-ink)',
                color: 'var(--color-paper)',
              }}
            >
              <PartIcon index={i} size={22} />
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-ink)' }}>
                {part.name}
              </span>
              <span style={{ fontSize: 16, color: 'var(--color-secondary)' }}>{part.what}</span>
            </span>
            {isLit && note && (
              <span
                style={{
                  marginLeft: 'auto',
                  flexShrink: 0,
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: 'var(--color-coach)',
                  color: 'var(--color-ink)',
                  fontSize: 15,
                  fontWeight: 700,
                  ...rise(note.progress, 8),
                }}
              >
                {note.text}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
