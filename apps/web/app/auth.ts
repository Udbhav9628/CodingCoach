// One switch for the whole app: the proxy uses it to gate pages. Turning
// sign-in back on sends a signed-out visitor away from those pages.

// TEMPORARY: sign-in is off for browser testing. Set back to true before shipping.
export const REQUIRE_SIGN_IN = false;

/** Pages a signed-out visitor is sent away from, once sign-in is on. */
export const PROTECTED_ROUTES = ['/learn'];
