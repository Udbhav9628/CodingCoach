'use client';

import { STRIP_OPTION } from '../shell/constants';

// Each reply gets different help: explain it another way, one step more, or an example on another problem.

export type ReplyIntent = 'didnt-understand' | 'still-stuck' | 'wants-example';

const REPLIES: [string, ReplyIntent][] = [
  ["I didn't get that", 'didnt-understand'],
  ['I tried it, still stuck', 'still-stuck'],
  ['Show me an example', 'wants-example'],
];

export function ReplyChips({ onPick }: { onPick: (text: string, intent: ReplyIntent) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {REPLIES.map(([text, intent]) => (
        <button
          key={intent}
          type="button"
          onClick={() => onPick(text, intent)}
          className={STRIP_OPTION}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
