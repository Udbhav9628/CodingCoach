import type { ReactNode } from 'react';

interface Props {
  label: string;
  children: ReactNode;
  /** Which side of the control it opens on: `top` for controls at the bottom of the screen. */
  side?: 'top' | 'bottom';
  /** `end` lines the tooltip's right edge up with the control's, for controls at the right edge. */
  align?: 'center' | 'end';
  /** Hidden for now, for example while the control's own menu is open over where it would show. */
  off?: boolean;
}

/** A short tooltip for a control that has no visible words. The browser's own `title` tooltip is slow and
 *  never shows on a disabled button. Keyboard focus shows it too, but not the focus a click leaves behind, or it
 *  would stay up after the mouse has gone. The group is named so it doesn't answer to a parent's `group`. */
export function Tooltip({ label, children, side = 'top', align = 'center', off = false }: Props) {
  return (
    <span className="group/tip relative flex">
      {children}
      <span
        hidden={off}
        role="tooltip"
        className={`pointer-events-none absolute z-[60] whitespace-nowrap rounded-input border border-code-line bg-code-bg px-2 py-1 text-caption text-code-text opacity-0 shadow-dropdown transition-opacity group-has-[:focus-visible]/tip:opacity-100 group-hover/tip:opacity-100 ${
          side === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
        } ${align === 'end' ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}
      >
        {label}
      </span>
    </span>
  );
}
