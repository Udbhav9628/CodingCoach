import { EASE } from '@coding-coach/ui';

/** Loads in a row that hit the same error before "Stuck? Ask me" is nudged. */
export const STRUGGLE_AFTER = 3;

export const TOUR_RELOAD_MS = 120;

export const RELOAD_DEBOUNCE_MS = 450;

/** How long Submit waits for the page built from what it grades to finish loading before reading it anyway. */
export const PAGE_SETTLE_MS = 3000;

/** How long the panes take to slide when the coach's step changes which of them show. */
export const PANE_SLIDE = { duration: 0.35, ease: EASE };

// Monaco themes are global by name, and an undefined name silently falls back to the light theme,
// so the name and its colours live together here.
export const EDITOR_THEME = 'github-dark';

// The learner wrote these files, so a reload has nothing else to restore them from. Versioned, so a later shape drops old entries instead of crashing on them.
export const DRAFT_VERSION = 3;

export const DRAFT_MAX_BYTES = 200_000;

/** Where the learner's choice of a docked or floating preview is kept. */
export const PREVIEW_LAYOUT_KEY = 'coding-coach:preview-layout';

export const UNDO_TIP_MAC = 'Tip: press ⌘Z to undo your last change (⇧⌘Z to redo).';
export const UNDO_TIP_OTHER = 'Tip: press Ctrl+Z to undo your last change (Ctrl+Y to redo).';

export const PAGE_RENDERED_NOTHING = 'The page rendered nothing.';

/** The thin bar along the top of each pane (files, the open file's tab, the page), one height for all three so
 *  they line up and leave the code the room. */
export const PANE_BAR = 'flex h-8 shrink-0 border-b border-code-line';

/** The small label over a pane: Files, Console. */
export const PANE_LABEL = 'text-micro font-semibold uppercase tracking-widest text-code-text-muted';

/** Where the editor (Monaco) is served from: copied into apps/web/public by scripts/copy-monaco.mjs. */
export const MONACO_VS_PATH = '/monaco/vs';

/** When the editor's loader says it is still working, and when it gives up and offers a reload. */
export const EDITOR_SLOW_MS = 6000;
export const EDITOR_GIVE_UP_MS = 25000;

export const EDITOR_LOADING = 'Loading the editor…';
export const EDITOR_SLOW = 'Still loading the editor. A slow connection can take a moment.';
export const EDITOR_FAILED =
  'The editor didn’t load. Check your connection, then reload. Your files are saved.';

/** The new-file control's name: the explorer's + button and the empty project's button. */
export const NEW_FILE = 'New file';

/** Scroll room under the code for the coach floating over the bottom of the workspace: its pill alone (bottom
 *  left, where it reaches the editor only when the file list is narrow), and with a caption of up to two lines
 *  at the bottom middle. */
export const CLEARANCE_PILL_PX = 48;
export const CLEARANCE_CAPTIONS_PX = 96;

/** How long a hover menu stays open after the mouse leaves it, so moving down to its list doesn't close it. */
export const MENU_CLOSE_DELAY_MS = 150;
