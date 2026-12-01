// Facts the privacy page (/privacy) states that only the operator can supply.
// scripts/privacy.test.mjs fails while any of them is still a placeholder, so
// the page cannot ship half-filled.
export const PRIVACY = {
  /** The person or company responsible for tracert.site (the data controller). */
  controller: "Robin Spottiswoode, a sole trader trading as Tracert, based in London, United Kingdom",
  /** Where people send privacy requests. Not a public issue tracker. */
  contact: "TODO: privacy contact email",
  /** GA event-data retention (GA Admin → Data collection and modification → Data retention → Event data). Read 2026-12-01. */
  analyticsRetention: "2 months",
  /** GA user-data retention (same page → User data). Read 2026-12-01. */
  analyticsUserRetention: "14 months",
  /** Date of the last change to what the page says (YYYY-MM-DD). */
  updated: "2026-12-01",
} as const;

export const PLACEHOLDER = /^TODO\b/;
