import type { ReactNode } from 'react';
import { interpolate } from 'remotion';

/** A marker sweep under words, drawn in as `progress` goes from 0 to 1. A thin line in `color` on a dark screen,
 *  where the marker's fill would wash the words out. */
export function Marked({
  progress,
  color,
  children,
}: {
  progress: number;
  color?: string;
  children: ReactNode;
}) {
  const fill = color ?? 'var(--color-marker)';
  return (
    <span
      style={{
        backgroundImage: `linear-gradient(${fill}, ${fill})`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: color ? '0 100%' : '0 88%',
        backgroundSize: `${interpolate(progress, [0, 1], [0, 100])}% ${color ? '6px' : '38%'}`,
      }}
    >
      {children}
    </span>
  );
}
