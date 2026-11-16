import { GraduationCapIcon } from '@coding-coach/ui';

/** Who is talking: the instructor's cap in a quiet circle. Neutral on purpose, so gold stays for what the coach is doing. */
export function CoachMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full ${size === 'sm' ? 'size-5 bg-ink text-paper' : 'size-8 bg-code-bg text-code-text'}`}
    >
      <GraduationCapIcon className={size === 'sm' ? 'size-3' : 'size-4'} />
    </span>
  );
}
