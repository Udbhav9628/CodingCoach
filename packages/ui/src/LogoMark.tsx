const SIZES = {
  sm: 'size-6 text-caption',
  md: 'size-7 text-micro',
  /** Alone, without the name beside it: as tall as a small button (h-9) next to it. */
  lg: 'size-9 text-small',
};

/** The course's mark, the `</>` square shown before its name in the site's and the lesson's headers. */
export function LogoMark({ size }: { size: keyof typeof SIZES }) {
  return (
    <span
      aria-hidden
      className={`grid place-items-center rounded-input bg-ink font-mono text-paper ${SIZES[size]}`}
    >
      {'</>'}
    </span>
  );
}
