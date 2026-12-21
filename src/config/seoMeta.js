import { FIRM_GEO, SITE_ORIGIN, buildRoutePath } from "./routes";
import { getLocaleBundle } from "../data/localeBundle";

function trimAtWordBoundary(text, maxLen = 158) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 3);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > maxLen * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[.,،:;\-\s]+$/, "")}...`;
}

export function getRouteSeoMeta(lang, guideId = null, origin = SITE_ORIGIN) {
  const bundle = getLocaleBundle(lang);
  const cleanOrigin = origin.replace(/\/+$/, "");
  const isArabic = lang === "ar";
  const path = buildRoutePath(lang, guideId);
  const canonicalUrl = `${cleanOrigin}${path}`;
  const heUrl = `${cleanOrigin}${buildRoutePath("he", guideId)}`;
  const arUrl = `${cleanOrigin}${buildRoutePath("ar", guideId)}`;
  const ogImage = `${cleanOrigin}/img/og-preview.jpg`;
  const logoUrl = `${cleanOrigin}/logo.svg`;

  const baseOrganization = {
    "@type": "LegalService",
    "@id": `${cleanOrigin}/#legal-service`,
    name: bundle.firm.fullName,
    alternateName: isArabic
      ? "דוד בניטה - משרד עורכי דין"
      : "دافيد بنيتا - مكتب محاماة",
    url: `${cleanOrigin}${buildRoutePath(lang, null)}`,
    logo: logoUrl,
    image: ogImage,
    telephone: "+972-50-624-7777",
    email: bundle.firm.email,
    knowsLanguage: ["he", "ar"],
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
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: FIRM_GEO.latitude,
      longitude: FIRM_GEO.longitude,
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

  if (!guideId) {
    const title = isArabic
      ? "دافيد بنيتا - مكتب محاماة | تسجيل المقاولين، وزارة الداخلية القدس الشرقية، التوكيل المستمر والأضرار"
      : "דוד בניטה - משרד עורכי דין | רישום קבלנים, משרד הפנים, ייפוי כוח מתמשך ונזיקין, ירושלים";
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
          url: `${cleanOrigin}${buildRoutePath(lang, area.id)}`,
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
          "@type": "FAQPage",
          "@id": `${canonicalUrl}#faq`,
          mainEntity: bundle.faqItems.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        },
      ],
    };

    return {
      lang,
      dir: "rtl",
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

  const guide = bundle.guides[guideId] || bundle.guides[bundle.defaultGuideId];
  const title = `${guide.title} | ${bundle.firm.fullName}`;
  const footerTag = `${bundle.firm.address}. ${bundle.firm.phoneDisplay}.`;
  const leadCandidate = `${guide.subtitle}. ${guide.introParagraphs[0]}`;
  const withFooter = `${guide.subtitle}. ${footerTag}`;
  const description =
    withFooter.length <= 158
      ? trimAtWordBoundary(`${guide.subtitle}. ${guide.introParagraphs[0]}`, 158 - footerTag.length - 1) +
        ` ${footerTag}`
      : trimAtWordBoundary(leadCandidate, 158);

  const serviceNode = {
    "@type": "Service",
    "@id": `${canonicalUrl}#service`,
    name: guide.title,
    serviceType: guide.title,
    description: guide.introParagraphs.join(" "),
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
        item: `${cleanOrigin}${buildRoutePath(lang, null)}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: guide.title,
        item: canonicalUrl,
      },
    ],
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [baseOrganization, serviceNode, breadcrumbNode],
  };

  return {
    lang,
    dir: "rtl",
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
