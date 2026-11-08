/** Loads in a row that hit the same error before "Stuck? Ask me" is nudged. */
export const STRUGGLE_AFTER = 3;

// While the coach types, the page refreshes line by line, like a saved file.
export const TOUR_RELOAD_MS = 120;

export const RELOAD_DEBOUNCE_MS = 450;

// One editor palette, defined once.
//
// Monaco themes are registered globally by name, and an editor asking for a name
// nobody has defined silently falls back to the default LIGHT theme. That is
// exactly what happened to the capstone workspace: it passed `theme="github-dark"`
// while the three components that defined it were all on other screens, so the
// learner got a white editor on that one topic. Keeping the definition in one
// place means a new workspace can never inherit the name without the colours.
export const EDITOR_THEME = 'github-dark';

// The learner wrote these files, so a reload has nothing else to restore them from. Versioned, so a later shape drops old entries instead of crashing on them.
export const DRAFT_VERSION = 3;

export const DRAFT_MAX_BYTES = 200_000;

export const UNDO_TIP_MAC = 'Tip: press ⌘Z to undo your last change (⇧⌘Z to redo).';
export const UNDO_TIP_OTHER = 'Tip: press Ctrl+Z to undo your last change (Ctrl+Y to redo).';

/** The console's error line when the page stopped without throwing anything. */
export const PAGE_RENDERED_NOTHING = 'The page rendered nothing.';
