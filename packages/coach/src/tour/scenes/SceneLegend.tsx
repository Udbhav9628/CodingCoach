import { rise, sceneText } from '../../courseIntro/scenes/sceneMotion';

export interface LegendItem {
  /** The term, in the coach's colour. */
  name: string;
  /** What it does, in plain words. */
  says: string;
  /** How far in it is, 0 to 1. */
  p: number;
}

/** The terms of a picture, in a row under it, each arriving as its word is said. */
export function SceneLegend({ items, top = 500 }: { items: LegendItem[]; top?: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 120,
        right: 120,
        top,
        display: 'flex',
        justifyContent: 'space-around',
        ...sceneText,
      }}
    >
      {items.map((item) => (
        <div key={item.name} style={{ width: 300, textAlign: 'center', ...rise(item.p, 12) }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--color-coach)' }}>
            {item.name}
          </div>
          <div style={{ fontSize: 22, color: 'var(--color-ink)' }}>{item.says}</div>
        </div>
      ))}
    </div>
  );
}
