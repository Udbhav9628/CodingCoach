import type { ButtonHTMLAttributes } from 'react';
import { Tooltip } from './Tooltip';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'type'> {
  /** What the button does, named once: its tooltip and what a screen reader says. */
  label: string;
  side?: 'top' | 'bottom';
  align?: 'center' | 'end';
}

/** A button with only an icon in it, and its name in a tooltip. */
export function IconButton({ label, side, align, children, ...button }: Props) {
  return (
    <Tooltip label={label} side={side} align={align}>
      <button type="button" aria-label={label} {...button}>
        {children}
      </button>
    </Tooltip>
  );
}
