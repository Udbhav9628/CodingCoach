export const STEP_DELAY = 950; // ms between steps during auto-run

// Collapse choreography, in ms.
export const JOIN = { quote: 700, slide: 450, fuse: 650 };

export const MATHS = { stack: 650, sum: 900 };

export const FLIP_START = 450;

export const FLIP_EACH = 380;

export const FLIP_SETTLE = 700;

// Operate choreography, in ms from the button press: sources read, wires draw, then the result.
export const WIRE_AT = 380;

export const OPERATE_RESULT_AT = 820;

export const CODE_AT = 1450;

export const SETTLED_AT = 2050;

export const OPERATE_RESULT_AT_PANEL = 200;

export const LANE_STAGGER = 1.1; // seconds between lane starts

export const LANE_DURATION = 2.1; // seconds for one lane's full drop→chew→result

// Stepped lanes, in ms from the lane's start. The result holds before the app row moves.
export const CHEW_AT = 450;

export const LANES_RESULT_AT = 1200;

export const NOTE_AT = 1650;

export const APP_AT = 2050;

export const NEXT_AT = 2350;

// Receipt flight, in ms: sources are read first and copies land before the amount exists.
export const READ_MS = 420;

export const FLY_MS = 640;

export const RULER_PX = 220;

// The file stays mounted and scrolls: a fresh excerpt per step read as three different files.
export const WINDOW = 8;

export const LINE_H = 21; // px — must match the line rows below, or the scroll misses

// What fits in the 400px column. A longer line starts just before its boxed expression, after "…".
export const VISIBLE_CHARS = 50;

export const FIRST_AT = 260;

export const GROUP_MS = 420;

export const POINT_AFTER = 260;

// Number is amber, text is sky, everywhere a value is drawn as a tile.
export const VALUE_TONES = {
  amber: {
    tile: 'bg-amber-400/[0.12] border-amber-400/30 text-amber-300',
    result: 'bg-amber-400/[0.16] border-amber-400/45 text-amber-200',
    glow: 'shadow-[0_0_26px_rgba(251,191,36,0.35)] border-amber-400/50',
    burst: 'bg-amber-300',
  },
  sky: {
    tile: 'bg-sky-400/[0.12] border-sky-400/30 text-sky-300',
    result: 'bg-sky-400/[0.16] border-sky-400/45 text-sky-200',
    glow: 'shadow-[0_0_26px_rgba(56,189,248,0.35)] border-sky-400/50',
    burst: 'bg-sky-300',
  },
} as const;
