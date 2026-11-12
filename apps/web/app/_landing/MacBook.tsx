import type { ReactNode } from 'react';

// A laptop seen from above, drawn in CSS (after Aceternity UI's "MacBook Scroll"). It has no
// screen of its own: the hero's demo stands on the deck's hinge as the screen, leaning back, and
// lifts off on scroll.

const KEY_SHADOW = {
  boxShadow:
    '0px -0.5px 2px 0 var(--color-mac-key) inset, -0.5px 0px 2px 0 var(--color-mac-key) inset',
};

type Legend = string | readonly [string, string];

function Key({
  className = 'w-6',
  align = 'items-center',
  children,
}: {
  className?: string;
  align?: 'items-center' | 'items-start' | 'items-end';
  children?: ReactNode;
}) {
  return (
    <div className="rounded-[4px] bg-white/20 p-[0.5px] shadow-xl shadow-white">
      <div
        className={`flex h-6 items-center justify-center rounded-[3.5px] bg-mac-key ${className}`}
        style={KEY_SHADOW}
      >
        <div
          className={`flex w-full flex-col justify-center px-[3px] text-[5px] text-white ${align}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function Legends({ keys }: { keys: readonly Legend[] }) {
  return keys.map((legend, i) => (
    <Key key={i}>
      {typeof legend === 'string' ? (
        <span>{legend}</span>
      ) : (
        <>
          <span>{legend[0]}</span>
          <span>{legend[1]}</span>
        </>
      )}
    </Key>
  ));
}

const FUNCTION_ROW = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'];
const NUMBER_ROW: Legend[] = [
  ['~', '`'],
  ['!', '1'],
  ['@', '2'],
  ['#', '3'],
  ['$', '4'],
  ['%', '5'],
  ['^', '6'],
  ['&', '7'],
  ['*', '8'],
  ['(', '9'],
  [')', '0'],
  ['—', '_'],
  ['+', '='],
];
const TOP_ROW: Legend[] = [...'QWERTYUIOP', ['{', '['], ['}', ']'], ['|', '\\']];
const HOME_ROW: Legend[] = [...'ASDFGHJKL', [':', ';'], ['"', "'"]];
const BOTTOM_ROW: Legend[] = [...'ZXCVBNM', ['<', ','], ['>', '.'], ['?', '/']];

const ROW = 'mb-[2px] flex w-full shrink-0 gap-[2px]';

function Keyboard() {
  return (
    <div className="mx-1 h-full rounded-md bg-mac-well p-1">
      <div className={ROW}>
        <Key className="w-10 items-end pb-[2px]" align="items-start">
          esc
        </Key>
        <Legends keys={FUNCTION_ROW} />
        <Key>
          <span className="mx-auto size-3.5 rounded-full bg-black ring-1 ring-neutral-800" />
        </Key>
      </div>
      <div className={ROW}>
        <Legends keys={NUMBER_ROW} />
        <Key className="w-10 items-end pb-[2px]" align="items-end">
          delete
        </Key>
      </div>
      <div className={ROW}>
        <Key className="w-10 items-end pb-[2px]" align="items-start">
          tab
        </Key>
        <Legends keys={TOP_ROW} />
      </div>
      <div className={ROW}>
        <Key className="w-[2.8rem] items-end pb-[2px]" align="items-start">
          caps lock
        </Key>
        <Legends keys={HOME_ROW} />
        <Key className="w-[2.85rem] items-end pb-[2px]" align="items-end">
          return
        </Key>
      </div>
      <div className={ROW}>
        <Key className="w-[3.65rem] items-end pb-[2px]" align="items-start">
          shift
        </Key>
        <Legends keys={BOTTOM_ROW} />
        <Key className="w-[3.65rem] items-end pb-[2px]" align="items-end">
          shift
        </Key>
      </div>
      <div className={ROW}>
        <Legends keys={['fn', 'control', 'option']} />
        <Key className="w-8">command</Key>
        <Key className="w-[8.2rem]" />
        <Key className="w-8">command</Key>
        <Legends keys={['option']} />
        <div className="mt-[2px] flex h-6 w-[4.9rem] flex-col items-center justify-end">
          <Key className="!h-3 w-6">▲</Key>
          <div className="flex">
            <Key className="!h-3 w-6">◀</Key>
            <Key className="!h-3 w-6">▼</Key>
            <Key className="!h-3 w-6">▶</Key>
          </div>
        </div>
      </div>
    </div>
  );
}

function SpeakerGrid() {
  return (
    <div
      className="mt-2 h-40"
      style={{
        backgroundImage: 'radial-gradient(circle, var(--color-mac-well) 0.5px, transparent 0.5px)',
        backgroundSize: '3px 3px',
      }}
    />
  );
}

/** The deck's width. */
const DECK_W = 512;
/** Its foot is a little further off than its top edge, and looks this much narrower. */
export const MAC_LID_TAPER = 0.926;
/** The lid's foot is the deck's width, so its nearer top edge is the widest part of the laptop. */
export const MAC_W = Math.round(DECK_W / MAC_LID_TAPER);
/** How tall the leaning lid looks, and the whole laptop with it. */
export const MAC_LID_H = 190;
export const MAC_H = MAC_LID_H + 352;

/** The keyboard deck, with the dark strip the screen stands over along its back edge. */
export function MacBookDeck() {
  return (
    <div className="mx-auto" style={{ width: DECK_W }} aria-hidden>
      <div className="relative h-[22rem] overflow-hidden rounded-2xl bg-mac-body shadow-[0_30px_60px_-30px_rgba(60,40,20,0.45)]">
        <div className="relative h-10 w-full">
          <div className="absolute inset-x-0 mx-auto h-4 w-[80%] bg-mac-well" />
        </div>
        <div className="relative flex">
          <div className="mx-auto w-[10%] overflow-hidden">
            <SpeakerGrid />
          </div>
          <div className="mx-auto w-[80%]">
            <Keyboard />
          </div>
          <div className="mx-auto w-[10%] overflow-hidden">
            <SpeakerGrid />
          </div>
        </div>
        <div
          className="mx-auto my-1 h-32 w-[40%] rounded-xl"
          style={{ boxShadow: '0px 0px 1px 1px rgb(0 0 0 / 0.13) inset' }}
        />
        <div className="absolute inset-x-0 bottom-0 mx-auto h-2 w-20 rounded-t-3xl bg-gradient-to-t from-mac-hinge to-mac-well" />
      </div>
    </div>
  );
}
