import { GraduationCapIcon } from '@coding-coach/ui';

/** Who is talking, beside the coach's pointer: the instructor's cap in a small circle. Neutral on purpose, so
 *  gold stays for what the coach is doing. */
export function CoachMark() {
  return (
    <span
      aria-hidden
      className="grid size-5 shrink-0 place-items-center rounded-full bg-ink text-paper"
    >
      <GraduationCapIcon className="size-3" />
    </span>
  );
}
