/** The coach's mark: a plain indigo circle with a spark. Calm and tool-like, not a character. */
export function CoachMark({ size }: { size: number }) {
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full bg-indigo-500 text-white"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 16 16" width={size * 0.56} height={size * 0.56}>
        <path
          d="M8 1.5l1.55 4.95L14.5 8l-4.95 1.55L8 14.5l-1.55-4.95L1.5 8l4.95-1.55z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}
