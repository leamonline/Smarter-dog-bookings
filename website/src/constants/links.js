// Where the marketing site sends a visitor who wants to book.
//
// Relative same-origin paths keep Vercel preview deployments and production on
// their own origin rather than leaking preview traffic onto smarterdog.co.uk.
// Open the wizard directly: its auth guard preserves the destination through
// sign-in and account setup, and avoids the marketing /book redirect.
export const BOOKING_URL = '/book/new';

// Where the small dog-silhouette circle next to the social icons in the
// footer sends staff. Relative path keeps preview deployments on their own origin,
// and "/stafflogin" is not a route this site owns, so it cannot loop.
export const STAFF_LOGIN_URL = '/stafflogin';
