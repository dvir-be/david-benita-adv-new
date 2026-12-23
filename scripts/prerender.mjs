import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { articlePublication } from "../src/config/contentRevisions.js";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const buildDir = path.join(rootDir, "build");
const ssrDir = path.join(rootDir, ".ssr-tmp");

function escapeAttr(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeText(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function safeJsonLd(obj) {
  return JSON.stringify(obj, null, 2).replace(/</g, "\\u003c");
}

function buildSeoHeadTags(seo) {
  return [
    `<title>${escapeText(seo.title)}</title>`,
    `<meta name="description" content="${escapeAttr(seo.description)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `<link rel="canonical" href="${escapeAttr(seo.canonicalUrl)}" />`,
    `<link rel="alternate" hreflang="he-IL" href="${escapeAttr(seo.heUrl)}" />`,
    `<link rel="alternate" hreflang="ar-IL" href="${escapeAttr(seo.arUrl)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeAttr(seo.heUrl)}" />`,
    `<meta property="og:type" content="${escapeAttr(seo.ogType || "website")}" />`,
    `<meta property="og:locale" content="${escapeAttr(seo.ogLocale)}" />`,
    `<meta property="og:locale:alternate" content="${escapeAttr(seo.ogLocaleAlternate)}" />`,
    `<meta property="og:site_name" content="${escapeAttr(seo.siteName)}" />`,
    `<meta property="og:title" content="${escapeAttr(seo.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(seo.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(seo.canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeAttr(seo.ogImage)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeAttr(seo.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(seo.ogImage)}" />`,
    `<script type="application/ld+json">\n${safeJsonLd(seo.jsonLd)}\n</script>`,
  ].join("\n    ");
}

function buildRobotsTxt(siteOrigin) {
  return [
    "# Robots policy for Adv. David Benita Law Firm (Jerusalem)",
    "# Search engines and AI answer engines are welcome to index all public legal pages.",
    "User-agent: *",
    "Allow: /",
    "",
    "User-agent: Googlebot",
    "Allow: /",
    "",
    "User-agent: Google-Extended",
    "Allow: /",
    "",
    "User-agent: Bingbot",
    "Allow: /",
    "",
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "",
    "User-agent: GPTBot",
    "Allow: /",
    "",
    "User-agent: ChatGPT-User",
    "Allow: /",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "",
    "User-agent: ClaudeBot",
    "Allow: /",
    "",
    "User-agent: Claude-SearchBot",
    "Allow: /",
    "",
    "User-agent: Applebot",
    "Allow: /",
    "",
    `Sitemap: ${siteOrigin}/sitemap.xml`,
    "",
  ].join("\n");
}

function buildSitemapXml(siteOrigin, routes, buildRoutePath, getContentModified) {
  const urlsXml = routes
    .map((entry) => {
      const loc = `${siteOrigin}${entry.path}`;
      const heHref = `${siteOrigin}${buildRoutePath(
        "he",
        entry.guideId,
        entry.articleId
      )}`;
      const arHref = `${siteOrigin}${buildRoutePath(
        "ar",
        entry.guideId,
        entry.articleId
      )}`;
      return [
        "  <url>",
        `    <loc>${escapeText(loc)}</loc>`,
        `    <lastmod>${getContentModified(entry.path)}</lastmod>`,
        `    <xhtml:link rel="alternate" hreflang="he-IL" href="${escapeAttr(heHref)}" />`,
        `    <xhtml:link rel="alternate" hreflang="ar-IL" href="${escapeAttr(arHref)}" />`,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeAttr(heHref)}" />`,
        "  </url>",
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    urlsXml,
    "</urlset>",
    "",
  ].join("\n");
}

function buildLlmsTxt(siteOrigin, heBundle, arBundle, buildRoutePath) {
  const formatAreas = (areas, lang) =>
    areas
      .map(
        (area) =>
          `- [${area.title}](${siteOrigin}${buildRoutePath(lang, area.id, null)}): ${area.summary}`
      )
      .join("\n");

  const formatArticles = (articles, lang) =>
    Object.values(articles)
      .map(
        (article) =>
          `- [${article.title}](${siteOrigin}${buildRoutePath(lang, null, article.id)}): ${article.subtitle}`
      )
      .join("\n");

  return [
    "# David Benita - Law Office (דוד בניטה - משרד עורכי דין | دافيد بنيتا - مكتب محاماة)",
    "",
    "> Jerusalem law firm (HaRav Kook 8, Jerusalem, Israel) providing legal counsel and representation in Hebrew and Arabic. Primary focus: Contractors Registration (including Branch 131 & 100, classification upgrades, Star contractor status), Ministry of Interior & Status Regularization for East Jerusalem residents (family reunification, center of life, citizenship, appeals), and Enduring Power of Attorney. Additional representation: civil tort, road accidents, work accidents (civil/employer liability), bodily injury, and private insurance claims (excluding National Insurance / Bituach Leumi).",
    "",
    "## Office Details",
    `- Attorney: Adv. David Benita (${heBundle.firm.name} / ${arBundle.firm.name})`,
    `- Address: ${heBundle.firm.address} / ${arBundle.firm.address}`,
    `- Office hours (Jerusalem): Sunday to Thursday, ${heBundle.firm.opens} to ${heBundle.firm.closes}`,
    `- [David Benita on Google Maps](${heBundle.firm.googleMapsUrl})`,
    `- Phone / WhatsApp: ${heBundle.firm.phoneDisplay} (${heBundle.firm.whatsappShortUrl})`,
    `- Email: ${heBundle.firm.email}`,
    `- Languages: Hebrew (${siteOrigin}/), Arabic (${siteOrigin}/ar/)`,
    `- Sitemap: ${siteOrigin}/sitemap.xml`,
    `- RSS Feed (Legal Guides): ${siteOrigin}/feed.xml`,
    `- Full machine-readable reference: ${siteOrigin}/llms-full.txt`,
    "",
    "## Core Departments (Hebrew)",
    formatAreas(heBundle.departmentAreas, "he"),
    "",
    "## Core Departments (Arabic - الأقسام الأساسية)",
    formatAreas(arBundle.departmentAreas, "ar"),
    "",
    "## Deep Legal Guides (Hebrew)",
    `- [מדריכים משפטיים](${siteOrigin}/guides/)`,
    formatArticles(heBundle.articles, "he"),
    "",
    "## Deep Legal Guides (Arabic - أدلة قانونية)",
    `- [الأدلة القانونية](${siteOrigin}/ar/guides/)`,
    formatArticles(arBundle.articles, "ar"),
    "",
    "## Secondary Practice Areas - Tort, Accidents & Insurance (Hebrew)",
    formatAreas(heBundle.tortInsuranceAreas, "he"),
    "",
    "## Secondary Practice Areas - Tort, Accidents & Insurance (Arabic)",
    formatAreas(arBundle.tortInsuranceAreas, "ar"),
    "",
  ].join("\n");
}

function buildLlmsFullTxt(siteOrigin, heBundle, arBundle, buildRoutePath, getGuideSources) {
  const sections = [
    "# David Benita - Law Office (Full Knowledge Reference for AI Engines)",
    "",
    `Canonical Home (Hebrew): ${siteOrigin}/`,
    `Canonical Home (Arabic): ${siteOrigin}/ar/`,
    `Office Address: ${heBundle.firm.address} | ${arBundle.firm.address}`,
    `- Office hours (Jerusalem): Sunday to Thursday, ${heBundle.firm.opens} to ${heBundle.firm.closes}`,
    `- [David Benita on Google Maps](${heBundle.firm.googleMapsUrl})`,
    `Phone: ${heBundle.firm.phoneDisplay} | WhatsApp: ${heBundle.firm.whatsappShortUrl} | Email: ${heBundle.firm.email}`,
    "",
    "Note: This law firm does NOT handle National Insurance (Bituach Leumi / التأمين الوطني) claims.",
    "",
  ];

  const appendLocale = (label, bundle) => {
    sections.push(`## ${label}`);
    sections.push("");
    sections.push(`### ${bundle.firm.fullName}`);
    sections.push(bundle.hero.promise);
    sections.push(bundle.hero.description);
    sections.push("");
    sections.push(`### ${bundle.about.whyTitle}`);
    for (const v of bundle.about.values) {
      sections.push(`- ${v.label}`);
    }
    sections.push("");

    for (const area of bundle.practiceAreas) {
      const guide = bundle.guides[area.id];
      const url = `${siteOrigin}${buildRoutePath(bundle.lang, area.id, null)}`;
      sections.push(`### ${guide.title} (${url})`);
      sections.push(`Subtitle: ${guide.subtitle}`);
      if (guide.geoAnswer) {
        sections.push(`Quick Answer: ${guide.geoAnswer}`);
      }
      for (const p of guide.introParagraphs) {
        sections.push(p);
      }
      if (guide.services) {
        sections.push("");
        sections.push(`Services (${guide.services.length}):`);
        for (const s of guide.services) {
          sections.push(`- **${s.title}**: ${s.text}`);
        }
      }
      if (guide.rights) {
        sections.push("");
        sections.push("Key Rights:");
        for (const r of guide.rights) {
          sections.push(`- ${r}`);
        }
      }
      if (guide.faqs) {
        sections.push("");
        sections.push("FAQs:");
        for (const f of guide.faqs) {
          sections.push(`- Q: ${f.question}`);
          sections.push(`  A: ${f.answer}`);
        }
      }
      sections.push("");
    }

    for (const article of Object.values(bundle.articles)) {
      const url = `${siteOrigin}${buildRoutePath(bundle.lang, null, article.id)}`;
      sections.push(`### Guide: ${article.title} (${url})`);
      sections.push(`Quick Answer: ${article.quickAnswer}`);
      for (const sec of article.sections) {
        sections.push(`#### ${sec.heading}`);
        for (const p of sec.paragraphs) {
          sections.push(p);
        }
      }
      if (article.tableRows?.length) {
        sections.push(`#### ${article.tableTitle}`);
        sections.push(article.tableHeaders.join(" | "));
        for (const row of article.tableRows) sections.push(row.join(" | "));
      }
      for (const source of getGuideSources(bundle.lang, article.id)) {
        sections.push(`- [${source.name}](${source.url})`);
      }
      for (const f of article.faqs || []) {
        sections.push(`- Q: ${f.question}`);
        sections.push(`  A: ${f.answer}`);
      }
      sections.push("");
    }

    sections.push(`### ${bundle.ui.faqHeading}`);
    for (const f of bundle.faqItems) {
      sections.push(`- Q: ${f.question}`);
      sections.push(`  A: ${f.answer}`);
    }
    sections.push("");
  };

  appendLocale("Hebrew Content (עברית)", heBundle);
  appendLocale("Arabic Content (العربية)", arBundle);

  return sections.join("\n");
}

function buildFeedXml(
  siteOrigin, heBundle, arBundle, buildRoutePath, getContentModified
) {
  const toRssDate = (date) => new Date(`${date}T00:00:00Z`).toUTCString();
  let lastModified = "";
  const items = [];

  const pushArticles = (bundle) => {
    for (const article of Object.values(bundle.articles)) {
      const articlePath = buildRoutePath(bundle.lang, null, article.id);
      const link = `${siteOrigin}${articlePath}`;
      const pubDate = toRssDate(articlePublication[article.id].date);
      const modified = getContentModified(articlePath);
      if (modified > lastModified) lastModified = modified;
      items.push(
        [
          "    <item>",
          `      <title>${escapeText(article.title)}</title>`,
          `      <link>${escapeText(link)}</link>`,
          `      <guid isPermaLink="true">${escapeText(link)}</guid>`,
          `      <pubDate>${pubDate}</pubDate>`,
          `      <description>${escapeText(article.quickAnswer)}</description>`,
          `      <category>${escapeText(article.caseType)}</category>`,
          "    </item>",
        ].join("\n")
      );
    }
  };

  pushArticles(heBundle);
  pushArticles(arBundle);

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeText(heBundle.firm.fullName)} | מדריכים משפטיים</title>`,
    `    <link>${escapeText(siteOrigin)}/</link>`,
    `    <atom:link href="${escapeAttr(siteOrigin)}/feed.xml" rel="self" type="application/rss+xml" />`,
    `    <description>${escapeText(
      "מדריכים משפטיים בעברית ובערבית מאת דוד בניטה - משרד עורכי דין בירושלים (הרב קוק 8): רישום קבלנים, משרד הפנים מזרח ירושלים וייפוי כוח מתמשך."
    )}</description>`,
    "    <language>he-il</language>",
    `    <lastBuildDate>${toRssDate(lastModified)}</lastBuildDate>`,
    items.join("\n"),
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

function buildNotFoundHtml(siteOrigin) {
  return `<!DOCTYPE html>
<html lang="he" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex, follow" />
    <title>העמוד לא נמצא | דוד בניטה - משרד עורכי דין</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <style>
      body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f6f9;color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;padding:24px}
      main{max-width:520px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:32px;text-align:center;box-shadow:0 12px 32px rgba(15,23,42,.08)}
      h1{margin:0 0 10px;font-size:26px}
      p{margin:0 0 18px;color:#475569;line-height:1.6}
      .links{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
      a{display:inline-block;padding:11px 20px;border-radius:8px;font-weight:700;text-decoration:none}
      .he{background:#1d4ed8;color:#fff}
      .ar{background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1}
    </style>
  </head>
  <body>
    <main>
      <h1>העמוד שחיפשתם לא נמצא</h1>
      <p>الصفحة التي تبحثون عنها غير موجودة. ניתן לחזור לעמוד הראשי בעברית או בערבית.</p>
      <div class="links">
        <a class="he" href="${escapeAttr(siteOrigin)}/">עמוד הבית (עברית)</a>
        <a class="ar" href="${escapeAttr(siteOrigin)}/ar/" lang="ar">الصفحة الرئيسية (العربية)</a>
        <a class="ar" href="/guides/">מדריכים משפטיים</a>
        <a class="ar" href="/ar/guides/" lang="ar">الأدلة القانونية</a>
      </div>
    </main>
  </body>
</html>
`;
}

function getDeployRevision() {
  // Vercel exposes the Git commit for deployments built from GitHub.
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA;
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], {
      cwd: rootDir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

async function main() {
  const templatePath = path.join(buildDir, "index.html");
  if (!fs.existsSync(templatePath)) {
    throw new Error("Missing build/index.html. Run `vite build` first.");
  }
  const templateHtml = fs.readFileSync(templatePath, "utf8");
  if (
    !templateHtml.includes("<!--SEO_HEAD_START-->") ||
    !templateHtml.includes("<!--SEO_HEAD_END-->") ||
    !templateHtml.includes('<div id="root">')
  ) {
    throw new Error("build/index.html is missing required prerender markers.");
  }

  const ssrEntryFile = fs
    .readdirSync(ssrDir)
    .find(
      (f) =>
        f.startsWith("entry-server.") &&
        (f.endsWith(".js") || f.endsWith(".mjs"))
    );
  if (!ssrEntryFile) {
    throw new Error("Missing SSR bundle in .ssr-tmp/");
  }

  const ssrModule = await import(
    pathToFileURL(path.join(ssrDir, ssrEntryFile)).href
  );
  const {
    INDEXNOW_KEY,
    SITE_ORIGIN,
    buildRoutePath,
    getAllRouteEntries,
    getContentModified,
    getGuideSources,
    getLocaleBundle,
    getRouteSeoMeta,
    renderRouteHtml,
  } = ssrModule;

  const routes = getAllRouteEntries();

  for (const entry of routes) {
    const appHtml = renderRouteHtml(entry.path);
    const seo = getRouteSeoMeta(
      entry.lang,
      entry.guideId,
      entry.articleId,
      SITE_ORIGIN
    );
    const headTags = buildSeoHeadTags(seo);

    const pageHtml = templateHtml
      .replace(
        /<html\s+lang="[^"]*"\s+dir="[^"]*"\s*>/i,
        () => `<html lang="${seo.lang}" dir="${seo.dir}">`
      )
      .replace(
        /<!--SEO_HEAD_START-->[\s\S]*?<!--SEO_HEAD_END-->/,
        () => headTags
      )
      .replace(
        /<div id="root">[\s\S]*?<\/div>/,
        () => `<div id="root">${appHtml}</div>`
      );

    const relOut =
      entry.path === "/"
        ? "index.html"
        : path.join(entry.path.replace(/^\/+|\/+$/g, ""), "index.html");
    const targetFile = path.join(buildDir, relOut);
    fs.mkdirSync(path.dirname(targetFile), { recursive: true });
    fs.writeFileSync(targetFile, pageHtml, "utf8");
  }

  const heBundle = getLocaleBundle("he");
  const arBundle = getLocaleBundle("ar");

  fs.writeFileSync(
    path.join(buildDir, "robots.txt"),
    buildRobotsTxt(SITE_ORIGIN),
    "utf8"
  );
  fs.writeFileSync(
    path.join(buildDir, "sitemap.xml"),
    buildSitemapXml(SITE_ORIGIN, routes, buildRoutePath, getContentModified),
    "utf8"
  );
  fs.writeFileSync(
    path.join(buildDir, "llms.txt"),
    buildLlmsTxt(SITE_ORIGIN, heBundle, arBundle, buildRoutePath),
    "utf8"
  );
  fs.writeFileSync(
    path.join(buildDir, "llms-full.txt"),
    buildLlmsFullTxt(SITE_ORIGIN, heBundle, arBundle, buildRoutePath, getGuideSources),
    "utf8"
  );
  fs.writeFileSync(
    path.join(buildDir, "feed.xml"),
    buildFeedXml(
      SITE_ORIGIN, heBundle, arBundle, buildRoutePath, getContentModified
    ),
    "utf8"
  );
  fs.writeFileSync(
    path.join(buildDir, `${INDEXNOW_KEY}.txt`),
    `${INDEXNOW_KEY}\n`,
    "utf8"
  );
  fs.writeFileSync(
    path.join(buildDir, "404.html"),
    buildNotFoundHtml(SITE_ORIGIN),
    "utf8"
  );

  const revision = getDeployRevision();
  if (revision) {
    fs.writeFileSync(path.join(buildDir, "deploy-revision.txt"), `${revision}\n`, "utf8");
  }

  fs.rmSync(ssrDir, { recursive: true, force: true });

  console.log(
    `Prerendered ${routes.length} bilingual HTML pages + 404.html, robots.txt, sitemap.xml, feed.xml, llms.txt, llms-full.txt, and IndexNow key (origin: ${SITE_ORIGIN}).`
  );
}

main().catch((err) => {
  console.error("Prerender failed:", err);
  process.exit(1);
});
