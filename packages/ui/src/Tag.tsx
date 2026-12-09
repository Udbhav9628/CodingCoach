import type { ReactNode } from 'react';

/** A small pill for lesson labels and status: neutral, or pale yellow when it should stand out. */
export function Tag({
  tone = 'neutral',
  children,
}: {
  tone?: 'neutral' | 'butter';
  children: ReactNode;
}) {
  const fill = tone === 'butter' ? 'bg-butter-pale' : 'bg-subtle';
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-small font-medium text-ink ${fill}`}>
      {children}
    </span>
  );
}
