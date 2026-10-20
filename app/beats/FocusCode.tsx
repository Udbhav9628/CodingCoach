'use client';

import { useState } from 'react';

// The muted part stays a uniform dim. Syntax-highlighting it was tried, and the focus stopped being the only thing the eye went to. On touch, where there is no hover, the focus stays highlighted and the explanation is simply not shown.

interface Props {
  code: string;
  focus?: string;
  explain?: string;
}

export function FocusCode({ code, focus, explain }: Props) {
  const [hovered, setHovered] = useState(false);

  const hasFocus = focus && code.includes(focus);
  let before = code;
  let after = '';
  if (hasFocus) {
    const idx = code.indexOf(focus!);
    before = code.slice(0, idx);
    after = code.slice(idx + focus!.length);
  }

  return (
    <div className="rounded-2xl bg-[#1a1b26] border border-white/[0.08] overflow-hidden">
      <pre className="px-5 py-4 font-mono text-[14px] sm:text-[15px] leading-[1.7] whitespace-pre-wrap break-words">
        {hasFocus ? (
          <>
            <span className="text-[#565f89]">{before}</span>
            <span
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              className={`relative rounded-md px-1 -mx-0.5 font-semibold text-[#c0caf5] bg-primary/15 ring-1 transition-all duration-200 ${
                explain ? 'cursor-help' : ''
              } ${hovered ? 'ring-primary/70 bg-primary/25' : 'ring-primary/30'}`}
            >
              {focus}
            </span>
            <span className="text-[#565f89]">{after}</span>
          </>
        ) : (
          <span className="text-[#c0caf5]">{code}</span>
        )}
      </pre>

      {/* Reserved explain row — always present so hover never shifts layout. */}
      {explain && (
        <div className="px-5 pb-3 min-h-[1.5rem]">
          <p
            className={`text-[13px] leading-[1.5] text-primary/90 transition-opacity duration-200 ${
              hovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {explain}
          </p>
        </div>
      )}
    </div>
  );
}
