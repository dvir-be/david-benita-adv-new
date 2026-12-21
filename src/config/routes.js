export const SITE_ORIGIN = (
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SITE_URL) ||
  (typeof process !== "undefined" && process.env?.SITE_URL) ||
  "https://david-benita-adv-new.vercel.app"
).replace(/\/+$/, "");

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

export function buildRoutePath(lang, guideId = null) {
  const isArabic = lang === "ar";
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

  const slug = remainder.replace(/^\/+/, "");
  if (slug && ROUTE_SLUGS.includes(slug)) {
    return { lang, guideId: slug, isLegacyHash: false };
  }

  const legacyMatch = /^#area\/([a-z0-9-]+)$/i.exec(String(hash || ""));
  if (legacyMatch) {
    const legacySlug = legacyMatch[1].toLowerCase();
    if (ROUTE_SLUGS.includes(legacySlug)) {
      return { lang, guideId: legacySlug, isLegacyHash: true };
    }
  }

  return { lang, guideId: null, isLegacyHash: false };
}

export function getAllRouteEntries() {
  const entries = [
    { lang: "he", guideId: null, path: "/" },
    { lang: "ar", guideId: null, path: "/ar/" },
  ];

  for (const slug of ROUTE_SLUGS) {
    entries.push({ lang: "he", guideId: slug, path: `/${slug}/` });
    entries.push({ lang: "ar", guideId: slug, path: `/ar/${slug}/` });
  }

  return entries;
}
