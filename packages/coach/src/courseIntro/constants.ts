export const SPEECH_MS_PER_WORD = 400;

export const SPEECH_MIN_MS = 2500;

/** A step whose app never reports back is let go after this long, so one stuck frame cannot freeze the tour. */
export const ACTIONS_GIVE_UP_MS = 8000;

/** How long the coach waits for the app to describe its screen before answering without it. */
export const SNAPSHOT_WAIT_MS = 1500;

/** After switching screens, the time the app needs to draw it before its elements can be found. */
export const SCREEN_DRAW_MS = 150;

/** The app is drawn this tall and scaled to fit the stage, so it reads at the same size on every screen. */
export const VIRTUAL_HEIGHT = 720;
/** Narrower than this the app would switch to a cramped layout, so it is scaled down instead. */
export const MIN_VIRTUAL_WIDTH = 1100;
