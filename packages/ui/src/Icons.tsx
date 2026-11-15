export function ArrowLeftIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function NavArrow() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}

const LINE_ICON = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

export function GraduationCapIcon({ className }: { className?: string }) {
  return (
    <svg className={className} {...LINE_ICON}>
      <path d="m2 9 10-5 10 5-10 5zM6 11.500v4.500c1.500 1.700 3.500 2.500 6 2.500s4.500-.8 6-2.500v-4.500M22 9v5" />
    </svg>
  );
}

export function PlayIcon({ className }: { className?: string }) {
  return (
    <svg className={className} {...LINE_ICON}>
      <path d="M7 4.500v15l12-7.500z" />
    </svg>
  );
}

export function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} {...LINE_ICON}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} {...LINE_ICON}>
      <path d="m5 12.500 4.500 4.500L19 7.500" />
    </svg>
  );
}

export function CodeBracketsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} {...LINE_ICON}>
      <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />
    </svg>
  );
}

/** A mentor beside a learner: the coach is a person teaching you, not a chat box. */
export function CoachIcon({ className }: { className?: string }) {
  return (
    <svg className={className} {...LINE_ICON}>
      <circle cx="8" cy="6.500" r="3" />
      <path d="M2.500 20v-1.500a5.500 5.500 0 0 1 11 0V20" />
      <circle cx="17.500" cy="10.500" r="2.200" />
      <path d="M14.500 20v-.8a3 3 0 0 1 6 0v.8" />
      <path d="M11 10.500l3.500 2" />
    </svg>
  );
}

export function PathBarsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} {...LINE_ICON}>
      <path d="M4 20v-5h4v5zM10 20v-9h4v9zM16 20V5h4v15z" />
    </svg>
  );
}
