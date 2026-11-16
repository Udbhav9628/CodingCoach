import type { ReactNode } from 'react';
import { FOCUS_RING } from './focus';

/**
 * primary: the main action on a screen. secondary: outlined, beside a primary. quiet: a text link
 * with an arrow. run: executes code, and nothing else is green.
 * The legacy variants keep the dark /learn screens readable until each one moves onto the design
 * system; do not use them in new code.
 */
export type ButtonVariant =
  'primary' | 'secondary' | 'quiet' | 'run' | 'legacy-blue' | 'legacy-glass';
export type ButtonSize = 'md' | 'sm' | 'legacy-cta';

const BASE = `inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:pointer-events-none aria-disabled:pointer-events-none ${FOCUS_RING}`;

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'rounded-button bg-ink text-paper hover:bg-ink-hover disabled:bg-ink/35 aria-disabled:bg-ink/35',
  secondary:
    'rounded-button border border-ink/25 bg-paper text-ink hover:border-ink/60 hover:bg-subtle disabled:text-muted disabled:border-line',
  quiet: 'rounded-input text-ink hover:text-secondary disabled:text-muted',
  run: 'rounded-button bg-success text-paper hover:bg-success-hover disabled:bg-success/40',
  'legacy-blue': 'rounded-md bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-50',
  'legacy-glass':
    'bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 hover:border-primary/50 disabled:opacity-30',
};

const SIZES: Record<ButtonSize, string> = {
  md: 'h-12 px-6 text-body',
  sm: 'h-9 px-4 text-small',
  'legacy-cta': 'w-full py-4 text-[15px] font-semibold rounded-xl',
};

/** The button styles as a class string, for a Link or anchor that must look like a Button. */
export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md') {
  const pad = variant === 'quiet' ? 'h-auto px-0' : '';
  return `${BASE} ${SIZES[size]} ${VARIANTS[variant]} ${pad}`;
}

interface ButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  type?: 'button' | 'submit';
  children: ReactNode;
  className?: string;
}

export function Button({
  onClick,
  disabled,
  variant = 'primary',
  size = 'md',
  type = 'button',
  children,
  className = '',
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${buttonClass(variant, size)} ${className}`}
    >
      {children}
    </button>
  );
}
