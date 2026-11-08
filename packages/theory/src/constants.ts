export const STEP_DELAY = 950; // ms between steps during auto-run

// Collapse choreography, in ms.
export const JOIN = { quote: 700, slide: 450, fuse: 650 };

export const MATHS = { stack: 650, sum: 900 };

export const FLIP_START = 450;

export const FLIP_EACH = 380;

export const FLIP_SETTLE = 700;

// Beat choreography, in ms from the button press. Cause strictly before effect:
// the sources are read, the wires draw, and only then does the result exist.
export const WIRE_AT = 380;

export const OPERATE_RESULT_AT = 820;

export const CODE_AT = 1450;

export const SETTLED_AT = 2050;

// With a panel, there are no wires to draw first — the operator runs almost at
// once and the RECEIPT takes the time instead, landing its amount around 1.2s,
// comfortably before the code line arrives.
export const OPERATE_RESULT_AT_PANEL = 200;

export const LANE_STAGGER = 1.1; // seconds between lane starts

export const LANE_DURATION = 2.1; // seconds for one lane's full drop→chew→result

// Stepped choreography, in ms from the moment one lane starts running. The gaps
// are the whole point: the result is allowed to just sit there before anything
// else moves, so the lane and the app row read as one thing happening twice
// rather than two things happening at once.
export const CHEW_AT = 450;

export const LANES_RESULT_AT = 1200;

export const NOTE_AT = 1650;

export const APP_AT = 2050;

export const NEXT_AT = 2350;

// Flight choreography, in ms. The sources are read first and the copies land
// before the amount exists — cause strictly before effect.
export const READ_MS = 420;

export const FLY_MS = 640;

export const RULER_PX = 220;

// The whole file stays mounted and scrolls to the line. A fresh excerpt each step made three lines of one file read as three files.
export const WINDOW = 8;

export const LINE_H = 21; // px — must match the line rows below, or the scroll misses

// About what fits in the 400px column at this size. A focused line whose boxed
// expression would fall past it is shown from a little before the expression,
// with a leading "…" — the box is the point, and it must never be clipped away.
export const VISIBLE_CHARS = 50;

export const FIRST_AT = 260;

export const GROUP_MS = 420;

export const POINT_AFTER = 260;
