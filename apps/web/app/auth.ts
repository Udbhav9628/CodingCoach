// TEMPORARY: sign-in is off for browser testing. Set back to true before shipping.
// Don't turn it on yet: proxy.ts sends a signed-out visitor to the Capstone 1 page, which is
// itself under /learn, so they would redirect forever. Give them a sign-in page to land on first.
export const REQUIRE_SIGN_IN = false;

export const PROTECTED_ROUTES = ['/learn'];
