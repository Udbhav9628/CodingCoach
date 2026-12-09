import { rise } from '../../courseIntro/scenes/sceneMotion';

/** The page's files, under its browser: what the page is made of. `css` is the stylesheet's place, 1 while
 *  it is there and 0 once it is removed: it is struck through, then drops away. */
export function FileChips({ shown, css }: { shown: number; css: number }) {
  const strike = Math.min(1, (1 - css) * 2);
  const drop = Math.max(0, (0.5 - css) * 2);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 626,
        display: 'flex',
        justifyContent: 'center',
        gap: 20,
        fontFamily: 'var(--font-mono)',
        fontSize: 22,
        ...rise(shown, 14),
      }}
    >
      {['index.html', 'styles.css'].map((name, i) => {
        const isCss = i === 1;
        return (
          <span
            key={name}
            style={{
              position: 'relative',
              padding: '10px 20px',
              borderRadius: 12,
              background: 'var(--color-paper)',
              border: '1px solid var(--color-line)',
              boxShadow: 'var(--shadow-panel)',
              color: 'var(--color-ink)',
              opacity: isCss ? 1 - drop : 1,
              transform: isCss ? `translateY(${drop * 40}px)` : undefined,
            }}
          >
            {name}
            {isCss && (
              <span
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  height: 3,
                  width: `calc((100% - 24px) * ${strike})`,
                  background: 'var(--color-ink)',
                }}
              />
            )}
          </span>
        );
      })}
    </div>
  );
}
