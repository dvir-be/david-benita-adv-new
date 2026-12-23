// Bump the affected paths when their content, links or structured data change.
export const INITIAL_CONTENT_DATE = "2026-12-22";

export const articlePublication = {
  "contractor-131-upgrade": { date: "2026-12-23", author: "legal-service" },
  "insurance-rejection-letter": { date: "2026-12-23", author: "legal-service" },
  "police-accident-report": { date: "2026-12-23", author: "legal-service" },
  "activate-power-of-attorney": { date: "2026-12-23", author: "legal-service" },
  "renovation-131-experience": { date: "2026-12-23", author: "legal-service" },
  "citizenship-residence-evidence": { date: "2026-12-23", author: "legal-service" },
  "power-of-attorney-first-meeting": { date: "2026-12-23", author: "legal-service" },
  "contractor-license-131": { date: INITIAL_CONTENT_DATE, author: "attorney" },
  "east-jerusalem-status-center-of-life": { date: INITIAL_CONTENT_DATE, author: "attorney" },
  "enduring-power-of-attorney-jerusalem": { date: INITIAL_CONTENT_DATE, author: "attorney" },
};

const modifiedByPath = {
  ...Object.fromEntries(["guides", "work-accidents", "road-accidents", "insurance-claims", "tort-claims", "bodily-injury"]
    .flatMap((slug) => [[`/${slug}/`, "2026-12-23"], [`/ar/${slug}/`, "2026-12-23"]])),
  "/": "2026-12-23",
  "/ar/": "2026-12-23",
  "/contractors-registration/": "2026-12-23",
  "/ar/contractors-registration/": "2026-12-23",
  "/interior-ministry/": "2026-12-23",
  "/ar/interior-ministry/": "2026-12-23",
  "/power-of-attorney/": "2026-12-23",
  "/ar/power-of-attorney/": "2026-12-23",
  "/guides/contractor-license-131/": "2026-12-23",
  "/ar/guides/contractor-license-131/": "2026-12-23",
  "/guides/east-jerusalem-status-center-of-life/": "2026-12-23",
  "/ar/guides/east-jerusalem-status-center-of-life/": "2026-12-23",
  "/guides/enduring-power-of-attorney-jerusalem/": "2026-12-23",
  "/ar/guides/enduring-power-of-attorney-jerusalem/": "2026-12-23",
};

export function getContentModified(path) {
  const articleId = path.split("/guides/")[1]?.replace(/\/$/, "");
  return modifiedByPath[path] || articlePublication[articleId]?.date || INITIAL_CONTENT_DATE;
}
