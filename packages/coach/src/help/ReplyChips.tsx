'use client';

// The ways back to the coach after an answer, as one tap each. They mean
// different things and get different help: the words missed (explain it another
// way, no more of the answer), they tried it and it still fails (one step more
// help), or they want to see an example (shown at once, on a different problem).

export type ReplyIntent = 'didnt-understand' | 'still-stuck' | 'wants-example';

export function ReplyChips({ onPick }: { onPick: (text: string, intent: ReplyIntent) => void }) {
  const chip =
    'rounded-full border border-border px-3 py-1 text-[12.5px] text-text-high hover:bg-white/[0.06]';
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onPick("I didn't get that", 'didnt-understand')}
        className={chip}
      >
        I didn&apos;t get that
      </button>
      <button
        type="button"
        onClick={() => onPick('I tried it, still stuck', 'still-stuck')}
        className={chip}
      >
        I tried it, still stuck
      </button>
      <button
        type="button"
        onClick={() => onPick('Show me an example', 'wants-example')}
        className={chip}
      >
        Show me an example
      </button>
    </div>
  );
}
