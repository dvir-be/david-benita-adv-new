// Bump the affected paths when their content, links or structured data change.
export const INITIAL_CONTENT_DATE = "2026-12-22";

const modifiedByPath = {
  "/guides/contractor-license-131/": "2026-12-23",
  "/ar/guides/contractor-license-131/": "2026-12-23",
  "/guides/east-jerusalem-status-center-of-life/": "2026-12-23",
  "/ar/guides/east-jerusalem-status-center-of-life/": "2026-12-23",
  "/guides/enduring-power-of-attorney-jerusalem/": "2026-12-23",
  "/ar/guides/enduring-power-of-attorney-jerusalem/": "2026-12-23",
};

export function getContentModified(path) {
  return modifiedByPath[path] || INITIAL_CONTENT_DATE;
}
