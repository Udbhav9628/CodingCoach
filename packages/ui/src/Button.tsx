import type { ReactNode } from 'react';

type Variant = 'primary' | 'primary-glass';
type Size = 'md' | 'cta';

const VARIANTS: Record<Variant, string> = {
  // White on the light brand blue was about 2.5:1; this is the call-to-action, so it needs to be readable.
  primary: 'bg-blue-600 text-white hover:bg-blue-500',
  'primary-glass':
    'bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 hover:border-primary/50',
};

const SIZES: Record<Size, string> = {
  md: 'px-4 py-2 rounded-md font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed',
  cta: 'w-full py-4 text-[15px] font-semibold rounded-xl flex items-center justify-center gap-2 disabled:opacity-30 disabled:pointer-events-none',
};

interface ButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
}

export function Button({
  onClick,
  disabled,
  variant = 'primary',
  size = 'md',
  children,
  className = '',
}: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`transition-all duration-200 ${SIZES[size]} ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
