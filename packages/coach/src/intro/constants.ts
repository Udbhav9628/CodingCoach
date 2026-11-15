export const SPEECH_MS_PER_WORD = 400;

export const SPEECH_MIN_MS = 2500;

/** What the viewer can choose, as multiples of normal speed. */
export const SPEEDS = [1, 1.25, 1.5, 2];

/** A step whose app never reports back is let go after this long, so one stuck frame cannot freeze the tour. */
export const ACTIONS_GIVE_UP_MS = 8000;

/** How often the progress bar is redrawn. */
export const PROGRESS_TICK_MS = 150;

/** The player bar fades after this long without the mouse moving. */
export const IDLE_HIDE_MS = 2000;

/** How long the big play or pause icon stays on the stage. */
export const FLASH_MS = 600;

/** Back restarts the current step if you are further in than this, instead of going to the one before. */
export const REPLAY_AFTER_MS = 3000;

/** The black strip under the app that holds the player bar, so the controls never cover the app. */
export const CONTROLS_HEIGHT = 72;

/** The app is drawn at this size and scaled to fit the stage, so it looks the same on every screen. */
export const VIRTUAL_WIDTH = 1280;
export const VIRTUAL_HEIGHT = 720;

/** The stage is never wider than this. */
export const STAGE_MAX_WIDTH = 1400;

/** Window height kept free under the stage so the title shows beneath the player. */
export const TITLE_PEEK = 96;

/** The coach panel pushes the app aside by this much. */
export const PANEL_WIDTH = 360;

/** Shared by the app, the player bar and the panel so they move as one. */
export const PANEL_TRANSITION = { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const };
