/**
 * Owner-provided facts. Empty values are simply not shown on the site.
 * Fill these in, push, and the footer + contact page pick them up.
 */
export const CONTACT = {
  /** Full URLs, e.g. "https://www.instagram.com/…" */
  instagram: "",
  facebook: "",
  tiktok: "",
  /** International format without "+", e.g. "201012345678" */
  whatsapp: "",
  email: "",
};

export const hasContact = Object.values(CONTACT).some(Boolean);

/**
 * The returns, privacy and terms pages are DRAFTS until the owner approves the wording.
 * While false: reachable by URL with a "draft" banner, not linked anywhere, noindex.
 * Set to true once approved — the footer and checkout then link to them.
 */
export const POLICIES_CONFIRMED = false;

export const DRAFT_PATHS = ["/returns", "/privacy", "/terms"];
