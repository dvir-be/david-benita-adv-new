export const SITE_ORIGIN = (
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SITE_URL) ||
  (typeof process !== "undefined" && process.env?.SITE_URL) ||
  "https://www.davidbenita.co.il"
).replace(/\/+$/, "");

export const INDEXNOW_KEY = "8f4c2b91e7a04d65b3c8f109a2e47d63";

export const SITE_LAST_UPDATED = "2026-12-22";

export const FIRM_GEO = {
  latitude: 31.7819,
  longitude: 35.2193,
};

export const ROUTE_SLUGS = [
  "contractors-registration",
  "interior-ministry",
  "power-of-attorney",
  "work-accidents",
  "road-accidents",
  "insurance-claims",
  "tort-claims",
  "bodily-injury",
];

export const DEPARTMENT_SLUGS = new Set([
  "contractors-registration",
  "interior-ministry",
  "power-of-attorney",
]);

export const ARTICLE_SLUGS = [
  "contractor-license-131",
  "east-jerusalem-status-center-of-life",
  "enduring-power-of-attorney-jerusalem",
];

export function getRuntimeSiteOrigin() {
  if (typeof document !== "undefined") {
    const canonicalHref = document
      .querySelector('link[rel="canonical"]')
      ?.getAttribute("href");
    if (canonicalHref) {
      try {
        return new URL(canonicalHref).origin;
      } catch {
        // fall through to SITE_ORIGIN
      }
    }
  }
  return SITE_ORIGIN;
}

export function buildRoutePath(lang, guideId = null, articleId = null) {
  const isArabic = lang === "ar";
  if (articleId) {
    return isArabic ? `/ar/guides/${articleId}/` : `/guides/${articleId}/`;
  }
  if (!guideId) {
    return isArabic ? "/ar/" : "/";
  }
  return isArabic ? `/ar/${guideId}/` : `/${guideId}/`;
}

export function parseLocationRoute(pathname, hash = "") {
  const cleanPath = String(pathname || "/")
    .replace(/\/+$/, "")
    .toLowerCase();

  let lang = "he";
  let remainder = cleanPath;

  if (cleanPath === "/ar") {
    lang = "ar";
    remainder = "";
  } else if (cleanPath.startsWith("/ar/")) {
    lang = "ar";
    remainder = cleanPath.slice(3);
  }

  const trimmed = remainder.replace(/^\/+/, "");

  if (trimmed.startsWith("guides/")) {
    const articleSlug = trimmed.slice("guides/".length);
    if (ARTICLE_SLUGS.includes(articleSlug)) {
      return { lang, guideId: null, articleId: articleSlug, isLegacyHash: false };
    }
  }

  if (trimmed && ROUTE_SLUGS.includes(trimmed)) {
    return { lang, guideId: trimmed, articleId: null, isLegacyHash: false };
  }

  const legacyMatch = /^#area\/([a-z0-9-]+)$/i.exec(String(hash || ""));
  if (legacyMatch) {
    const legacySlug = legacyMatch[1].toLowerCase();
    if (ROUTE_SLUGS.includes(legacySlug)) {
      return { lang, guideId: legacySlug, articleId: null, isLegacyHash: true };
    }
  }

  return { lang, guideId: null, articleId: null, isLegacyHash: false };
}

export function getAllRouteEntries() {
  const entries = [
    { lang: "he", guideId: null, articleId: null, path: "/" },
    { lang: "ar", guideId: null, articleId: null, path: "/ar/" },
  ];

  for (const slug of ROUTE_SLUGS) {
    entries.push({ lang: "he", guideId: slug, articleId: null, path: `/${slug}/` });
    entries.push({
      lang: "ar",
      guideId: slug,
      articleId: null,
      path: `/ar/${slug}/`,
    });
  }

  for (const articleSlug of ARTICLE_SLUGS) {
    entries.push({
      lang: "he",
      guideId: null,
      articleId: articleSlug,
      path: `/guides/${articleSlug}/`,
    });
    entries.push({
      lang: "ar",
      guideId: null,
      articleId: articleSlug,
      path: `/ar/guides/${articleSlug}/`,
    });
  }

  return entries;
}
