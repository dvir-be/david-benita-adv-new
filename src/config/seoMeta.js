import {
  SITE_LAST_UPDATED,
  SITE_ORIGIN,
  buildRoutePath,
} from "./routes";
import { articlePublication, getContentModified } from "./contentRevisions";
import { getGuideSources } from "../data/guideSources";
import { getLocaleBundle } from "../data/localeBundle";

function trimAtWordBoundary(text, maxLen = 158) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 3);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > maxLen * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[.,،:;\-\s]+$/, "")}...`;
}

export function getRouteSeoMeta(
  lang,
  guideId = null,
  articleId = null,
  origin = SITE_ORIGIN
) {
  const bundle = getLocaleBundle(lang);
  const cleanOrigin = origin.replace(/\/+$/, "");
  const isArabic = lang === "ar";
  const path = buildRoutePath(lang, guideId, articleId);
  const canonicalUrl = `${cleanOrigin}${path}`;
  const heUrl = `${cleanOrigin}${buildRoutePath("he", guideId, articleId)}`;
  const arUrl = `${cleanOrigin}${buildRoutePath("ar", guideId, articleId)}`;
  const ogImage = `${cleanOrigin}/img/og-preview.jpg`;
  const logoUrl = `${cleanOrigin}/logo.svg`;
  const inLanguage = isArabic ? "ar-IL" : "he-IL";
  const dateModified = getContentModified(path);

  const baseOrganization = {
    "@type": "LegalService",
    "@id": `${cleanOrigin}/#legal-service`,
    name: bundle.firm.fullName,
    alternateName: isArabic
      ? "דוד בניטה - משרד עורכי דין"
      : "دافيد بنيتا - مكتب محاماة",
    url: `${cleanOrigin}${buildRoutePath(lang, null, null)}`,
    logo: logoUrl,
    image: ogImage,
    telephone: "+972-50-624-7777",
    email: bundle.firm.email,
    knowsLanguage: ["he", "ar"],
    hasMap: bundle.firm.googleMapsUrl,
    sameAs: [bundle.firm.googleMapsUrl],
    openingHoursSpecification: [{
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: bundle.firm.opens,
      closes: bundle.firm.closes,
    }],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+972-50-624-7777",
      contactType: "customer service",
      availableLanguage: ["Hebrew", "Arabic"],
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: isArabic ? "هراف كوك 8" : "הרב קוק 8",
      addressLocality: isArabic ? "القدس" : "ירושלים",
      addressCountry: "IL",
      postalCode: bundle.firm.postalCode,
    },
    geo: {
      "@type": "GeoCoordinates",
      ...bundle.firm.geo,
    },
    areaServed: [
      {
        "@type": "City",
        name: isArabic ? "القدس" : "ירושלים",
      },
      {
        "@type": "Country",
        name: "Israel",
      },
    ],
    founder: {
      "@type": "Person",
      "@id": `${cleanOrigin}/#attorney`,
      name: bundle.firm.name,
      jobTitle: isArabic ? "محامٍ" : "עורך דין",
      worksFor: { "@id": `${cleanOrigin}/#legal-service` },
    },
  };

  const buildFaqNode = (faqs) => ({
    "@type": "FAQPage",
    "@id": `${canonicalUrl}#faq`,
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  });

  // 1. Deep-Dive Guide Article Route (/guides/<slug>/ or /ar/guides/<slug>/)
  if (articleId) {
    const article =
      bundle.articles[articleId] || Object.values(bundle.articles)[0];
    const parentGuide = bundle.guides[article.parentGuideId];
    const title = `${article.searchTitle || article.title} | ${bundle.firm.name}`;
    const description = trimAtWordBoundary(article.metaDescription, 158);

    const sources = getGuideSources(lang, article.id);
    const articleNode = {
      "@type": "Article",
      "@id": `${canonicalUrl}#article`,
      headline: article.title,
      url: canonicalUrl,
      isPartOf: { "@id": cleanOrigin + buildRoutePath(lang, "guides") + "#library" },
      about: { "@id": cleanOrigin + buildRoutePath(lang, article.parentGuideId) + "#service" },
      description,
      inLanguage,
      datePublished: articlePublication[article.id].date,
      dateModified,
      image: ogImage,
      author: { "@id": `${cleanOrigin}/#${articlePublication[article.id].author}` },
      publisher: { "@id": `${cleanOrigin}/#legal-service` },
      citation: sources.map((source) => ({
        "@type": "WebPage",
        name: source.name,
        url: source.url,
      })),
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": canonicalUrl,
      },
    };

    const breadcrumbNode = {
      "@type": "BreadcrumbList",
      "@id": `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: isArabic ? "الرئيسية" : "עמוד הבית",
          item: `${cleanOrigin}${buildRoutePath(lang, null, null)}`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: parentGuide ? parentGuide.title : article.caseType,
          item: `${cleanOrigin}${buildRoutePath(
            lang,
            article.parentGuideId,
            null
          )}`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: article.title,
          item: canonicalUrl,
        },
      ],
    };

    const graph = [baseOrganization, articleNode, breadcrumbNode];
    if (article.faqs && article.faqs.length > 0) {
      graph.push(buildFaqNode(article.faqs));
    }

    return {
      lang,
      dir: "rtl",
      ogType: "article",
      ogLocale: isArabic ? "ar_IL" : "he_IL",
      ogLocaleAlternate: isArabic ? "he_IL" : "ar_IL",
      title,
      description,
      canonicalUrl,
      heUrl,
      arUrl,
      ogImage,
      ogImageAlt: isArabic
        ? "المحامي دافيد بنيتا في المحكمة العليا بالقدس"
        : "עו״ד דוד בניטה בבית המשפט העליון בירושלים",
      siteName: bundle.firm.fullName,
      jsonLd: { "@context": "https://schema.org", "@graph": graph },
    };
  }

  if (guideId === "guides") {
    const title = bundle.ui.guidesStripHeading + " | " + bundle.firm.fullName;
    const description = bundle.ui.libraryDescription;
    const items = bundle.departmentAreas.flatMap((area) =>
      Object.values(bundle.articles).filter((a) => a.parentGuideId === area.id)
    );
    const collection = {
      "@type": "CollectionPage",
      "@id": canonicalUrl + "#library",
      url: canonicalUrl,
      name: title,
      description,
      inLanguage,
      dateModified,
      publisher: { "@id": baseOrganization["@id"] },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: items.length,
        itemListElement: items.map((article, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: article.title,
          url: cleanOrigin + buildRoutePath(lang, null, article.id),
        })),
      },
    };
    return {
      lang, dir: "rtl", title, description, canonicalUrl, heUrl, arUrl,
      ogType: "website",
      ogLocale: isArabic ? "ar_IL" : "he_IL",
      ogLocaleAlternate: isArabic ? "he_IL" : "ar_IL",
      ogImage, ogImageAlt: bundle.hero.photoCaption, siteName: bundle.firm.fullName,
      jsonLd: { "@context": "https://schema.org", "@graph": [baseOrganization, collection] },
    };
  }

  // 2. Home Route (/ or /ar/)
  if (!guideId) {
    const title = isArabic
      ? "محامي القدس دافيد بنيتا | لمّ الشمل وتسجيل المقاولين والتوكيل المستمر"
      : "עו״ד דוד בניטה בירושלים | רישום קבלנים, מעמד וייפוי כוח מתמשך";
    const description = isArabic
      ? "دافيد بنيتا - مكتب محاماة في القدس (هراف كوك 8). تسجيل المقاولين، وزارة الداخلية القدس الشرقية، التوكيل المستمر ودعاوى الأضرار والتأمين. 050-624-7777."
      : "דוד בניטה - משרד עורכי דין בירושלים (הרב קוק 8). רישום קבלנים, משרד הפנים מזרח ירושלים, ייפוי כוח מתמשך, נזיקין וביטוח. טלפון: 050-624-7777.";

    const offerCatalog = {
      "@type": "OfferCatalog",
      name: isArabic ? "مجالات التخصص في المكتب" : "תחומי ההתמחות של המשרד",
      itemListElement: bundle.practiceAreas.map((area) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: area.title,
          description: area.summary,
          url: `${cleanOrigin}${buildRoutePath(lang, area.id, null)}`,
        },
      })),
    };

    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          ...baseOrganization,
          description,
          hasOfferCatalog: offerCatalog,
        },
        {
          "@type": "WebSite",
          "@id": `${cleanOrigin}/#website`,
          url: `${cleanOrigin}/`,
          name: bundle.firm.fullName,
          inLanguage: ["he-IL", "ar-IL"],
        },
        {
          "@type": "WebPage",
          "@id": `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: title,
          inLanguage,
          datePublished: SITE_LAST_UPDATED,
          dateModified,
          isPartOf: { "@id": `${cleanOrigin}/#website` },
        },
        buildFaqNode(bundle.faqItems),
      ],
    };

    return {
      lang,
      dir: "rtl",
      ogType: "website",
      ogLocale: isArabic ? "ar_IL" : "he_IL",
      ogLocaleAlternate: isArabic ? "he_IL" : "ar_IL",
      title,
      description,
      canonicalUrl,
      heUrl,
      arUrl,
      ogImage,
      ogImageAlt: isArabic
        ? "المحامي دافيد بنيتا في المحكمة العليا بالقدس"
        : "עו״ד דוד בניטה בבית המשפט העליון בירושלים",
      siteName: bundle.firm.fullName,
      jsonLd,
    };
  }

  // 3. Department / Practice Area Route (/<slug>/ or /ar/<slug>/)
  const guide = bundle.guides[guideId] || bundle.guides[bundle.defaultGuideId];
  const title = guide.searchTitle + " | " + bundle.firm.name;
  const description = guide.searchDescription + " " + bundle.firm.phoneDisplay + ".";

  const serviceNode = {
    "@type": "Service",
    "@id": `${canonicalUrl}#service`,
    name: guide.searchTitle,
    serviceType: guide.title,
    description: guide.geoAnswer || guide.introParagraphs.join(" "),
    provider: { "@id": `${cleanOrigin}/#legal-service` },
    areaServed: [
      {
        "@type": "City",
        name: isArabic ? "القدس" : "ירושלים",
      },
      {
        "@type": "Country",
        name: "Israel",
      },
    ],
    url: canonicalUrl,
  };

  if (guide.services && guide.services.length > 0) {
    serviceNode.hasOfferCatalog = {
      "@type": "OfferCatalog",
      name: bundle.ui.guideDeptServicesHeading,
      itemListElement: guide.services.map((srv) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: srv.title,
          description: srv.text,
        },
      })),
    };
  }

  const breadcrumbNode = {
    "@type": "BreadcrumbList",
    "@id": `${canonicalUrl}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: isArabic ? "الرئيسية" : "עמוד הבית",
        item: `${cleanOrigin}${buildRoutePath(lang, null, null)}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: guide.title,
        item: canonicalUrl,
      },
    ],
  };

  const webPageNode = {
    "@type": "WebPage",
    "@id": `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: title,
    inLanguage,
    datePublished: SITE_LAST_UPDATED,
    dateModified,
  };

  const sources = getGuideSources(lang, guideId);
  if (sources.length) {
    webPageNode.citation = sources.map(({ name, url }) => ({ "@type": "WebPage", name, url }));
  }
  webPageNode.mainEntity = { "@id": serviceNode["@id"] };
  const graph = [baseOrganization, serviceNode, breadcrumbNode, webPageNode];
  if (guide.faqs && guide.faqs.length > 0) {
    graph.push(buildFaqNode(guide.faqs));
  }

  return {
    lang,
    dir: "rtl",
    ogType: "website",
    ogLocale: isArabic ? "ar_IL" : "he_IL",
    ogLocaleAlternate: isArabic ? "he_IL" : "ar_IL",
    title,
    description,
    canonicalUrl,
    heUrl,
    arUrl,
    ogImage,
    ogImageAlt: isArabic
      ? "المحامي دافيد بنيتا في المحكمة العليا بالقدس"
      : "עו״ד דוד בניטה בבית המשפט העליון בירושלים",
    siteName: bundle.firm.fullName,
    jsonLd: { "@context": "https://schema.org", "@graph": graph },
  };
}
