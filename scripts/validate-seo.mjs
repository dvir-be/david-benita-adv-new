import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  INDEXNOW_KEY,
  SITE_ORIGIN,
  buildRoutePath,
  getAllRouteEntries,
} from "../src/config/routes.js";
import { getContentModified } from "../src/config/contentRevisions.js";
import { getGuideSources } from "../src/data/guideSources.js";
import { ARTICLES_HE } from "../src/data/articlesHe.js";
import { ARTICLES_AR } from "../src/data/articlesAr.js";
import { PRACTICE_GUIDES } from "../src/data/practiceGuides.js";
import { AR_PRACTICE_GUIDES } from "../src/data/practiceGuidesAr.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const buildDir = path.join(rootDir, "build");

const errors = [];

function check(cond, msg) {
  if (!cond) errors.push(msg);
}

function validateJsonLdObject(obj, fileLabel) {
  const str = JSON.stringify(obj);
  check(
    !str.includes("vercel.app"),
    `${fileLabel}: JSON-LD still references vercel.app`
  );
  const graph = Array.isArray(obj["@graph"]) ? obj["@graph"] : [obj];
  for (const node of graph) {
    if (node["@type"] === "LegalService") {
      check(
        !("availableLanguage" in node),
        `${fileLabel}: availableLanguage must be on ContactPoint, not LegalService`
      );
      check(
        Boolean(node.contactPoint && node.contactPoint.availableLanguage),
        `${fileLabel}: LegalService missing contactPoint.availableLanguage`
      );
      check(
        node.hasMap?.includes("0x150329d2ee717097:0x96c242eaa23b745e") &&
        node.sameAs?.includes(node.hasMap) && node.address?.postalCode === "9422608" &&
        node.hasMap.includes("!3d" + node.geo?.latitude + "!4d" + node.geo?.longitude),
        fileLabel + ": office location and Google Maps listing differ"
      );
      check(
        Boolean(node.geo && node.geo.latitude && node.geo.longitude),
        `${fileLabel}: LegalService missing geo coordinates`
      );
    }
    if (node.hasOfferCatalog && Array.isArray(node.hasOfferCatalog.itemListElement)) {
      for (const offer of node.hasOfferCatalog.itemListElement) {
        check(
          !("position" in offer),
          `${fileLabel}: Offer must not include position property`
        );
      }
    }
  }
}

const routes = getAllRouteEntries();
const seenTitles = new Set();

function alternates({ guideId, articleId }) {
  return [
    ["he-IL", "he"],
    ["ar-IL", "ar"],
    ["x-default", "he"],
  ].map(([hreflang, lang]) => [
    hreflang,
    `${SITE_ORIGIN}${buildRoutePath(lang, guideId, articleId)}`,
  ]);
}

for (const entry of routes) {
  const rel =
    entry.path === "/"
      ? "index.html"
      : path.join(entry.path.replace(/^\/+|\/+$/g, ""), "index.html");
  const fullPath = path.join(buildDir, rel);
  check(fs.existsSync(fullPath), `Missing prerendered HTML: ${rel}`);
  if (!fs.existsSync(fullPath)) continue;

  const html = fs.readFileSync(fullPath, "utf8");
  const expectedLang = entry.lang;

  check(
    html.includes(`<html lang="${expectedLang}" dir="rtl">`),
    `${rel}: wrong <html lang/dir>`
  );
  check(!html.includes("<!--APP_HTML-->"), `${rel}: unreplaced APP_HTML marker`);
  check(
    !html.includes("<!--SEO_HEAD_START-->"),
    `${rel}: unreplaced SEO_HEAD marker`
  );
  check(
    !html.includes("vercel.app"),
    `${rel}: leftover vercel.app reference`
  );
  check(
    !/ביטוח לאומי|בל\/250|ללא עלות|הרב קוק 19|التأمين الوطني|مجاناً|مجاني|—|–/.test(
      html
    ),
    `${rel}: forbidden copy or em/en dash detected`
  );

  // Check exact 1 <title>, unique, non-empty
  const titles = [...html.matchAll(/<title>([^<]+)<\/title>/g)];
  check(titles.length === 1, `${rel}: expected 1 <title>, found ${titles.length}`);
  if (titles[0]) {
    const titleVal = titles[0][1].trim();
    check(!seenTitles.has(titleVal), `${rel}: duplicate <title>: ${titleVal}`);
    check([...titleVal].length < 70, rel + ": search title is too long for Bing");
    seenTitles.add(titleVal);
  }

  // Check <meta name="description"> length <= 165 and no broken phone
  const descs = [
    ...html.matchAll(/<meta name="description" content="([^"]+)" \/>/g),
  ];
  check(descs.length === 1, `${rel}: expected 1 meta description`);
  if (descs[0]) {
    const descVal = descs[0][1];
    check(
      descVal.length >= 60 && descVal.length <= 165,
      `${rel}: meta description length ${descVal.length} out of range (60..165)`
    );
    check(
      descVal.includes("050-624-7777") && !descVal.endsWith("..."),
      `${rel}: meta description missing full phone number or ends truncated (${descVal})`
    );
  }

  // Check exact 1 <h1>
  const h1s = [...html.matchAll(/<h1[\s>]/g)];
  check(h1s.length === 1, `${rel}: expected 1 <h1>, found ${h1s.length}`);

  check(
    html.includes('name="msvalidate.01" content="8599E1D778A30D2DAFD2EE076ECD5879"'),
    `${rel}: missing Bing msvalidate.01 verification tag`
  );
  check(
    html.includes("G-MX92PB6PBE"),
    `${rel}: missing Google Analytics 4 measurement ID`
  );
  check(
    html.includes('rel="manifest" href="/site.webmanifest"'),
    `${rel}: missing site.webmanifest link`
  );
  check(
    html.includes('type="application/rss+xml"'),
    `${rel}: missing RSS feed link`
  );
  const expectedCanonical = `${SITE_ORIGIN}${entry.path}`;
  check(
    html.includes(`<link rel="canonical" href="${expectedCanonical}" />`),
    `${rel}: missing or mismatched canonical (${expectedCanonical})`
  );
  for (const [language, url] of alternates(entry)) {
    check(
      html.includes(`<link rel="alternate" hreflang="${language}" href="${url}" />`),
      `${rel}: wrong ${language} alternate URL`
    );
  }

  // Directories list guides. All other pages have a visible FAQ.
  const ldMatch = html.match(
    /<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/
  );
  check(Boolean(ldMatch), `${rel}: missing JSON-LD script`);
  if (ldMatch) {
    try {
      const parsed = JSON.parse(ldMatch[1]);
      validateJsonLdObject(parsed, rel);
      const graph = parsed["@graph"] || [parsed];
      if (entry.guideId === "guides") {
        const listing = graph.find((node) => node["@type"] === "CollectionPage")?.mainEntity;
        const expected = routes.filter((route) => route.articleId && route.lang === entry.lang);
        check(listing?.["@type"] === "ItemList" && listing.numberOfItems === expected.length,
          rel + ": incorrect directory size");
        for (const route of expected) {
          check(listing?.itemListElement?.some((item) => item.url === SITE_ORIGIN + route.path)
            && html.includes('href="' + route.path + '"'), rel + ": missing guide " + route.path);
        }
      } else {
        check(graph.some((node) => node["@type"] === "FAQPage"), rel + ": missing FAQPage");
      }
      if (entry.articleId) {
        const article = graph.find((node) => node["@type"] === "Article");
        check(Boolean(article), `${rel}: expected Article in JSON-LD @graph`);
        const modified = getContentModified(entry.path);
        check(
          article?.dateModified === modified && html.toLowerCase().includes(`datetime="${modified}"`),
          `${rel}: article date disagrees with displayed content date`
        );
        const sources = getGuideSources(entry.lang, entry.articleId);
        check(sources.length > 0, `${rel}: missing government sources`);
        for (const source of sources) {
          check(
            article?.citation?.some((citation) => citation.url === source.url) &&
              html.includes(`href="${source.url}"`),
            `${rel}: source missing from visible content or Article citation: ${source.url}`
          );
        }
      }
    } catch (e) {
      errors.push(`${rel}: invalid JSON-LD JSON (${e.message})`);
    }
  }

  // Check SSR body is non-empty and does not bake opacity:0 on main content
  const rootMatch = html.match(
    /<div id="root">([\s\S]*?)<\/div>\s*(?:<script|<\/body>)/
  );
  check(
    Boolean(rootMatch && rootMatch[1].length > 2000),
    `${rel}: prerendered #root HTML looks empty or too small`
  );
}

// Validate rendered links, including same-page fragments and the other language.
const pages = new Map(routes.map(({ path: route }) => [
  route, fs.readFileSync(path.join(buildDir, route, "index.html"), "utf8"),
]));
for (const { path: route, lang, articleId } of routes) {
  const html = pages.get(route);
  if (articleId) {
    const articles = lang === "ar" ? ARTICLES_AR : ARTICLES_HE;
    const services = lang === "ar" ? AR_PRACTICE_GUIDES : PRACTICE_GUIDES;
    const article = articles[articleId];
    check(article?.id === articleId && article.caseType === services[article.parentGuideId]?.caseType,
      route + ": invalid contact topic or parent practice area");
    if (article) {
      const parent = buildRoutePath(lang, article.parentGuideId);
      for (const source of [buildRoutePath(lang), parent]) {
        check(pages.get(source)?.includes('href="' + route + '"'), source + ": missing link to " + route);
      }
      for (const related of article.relatedIds || []) {
        check(related !== articleId && articles[related] &&
          html.includes('href="' + buildRoutePath(lang, null, related) + '"'),
          route + ": invalid related guide " + related);
      }
      check(article.tableRows?.every((row) => row.length === article.tableHeaders.length),
        route + ": incomplete comparison table");
    }
  }
  const directory = buildRoutePath(lang, "guides");
  check(html.includes('class="footer-map-link" href="https://www.google.com/maps/place/'),
    route + ": missing Google business profile in the footer");
  if (route === buildRoutePath(lang)) {
    check(html.includes('href="https://g.page/r/CV50O6LqQsKWEBM/review"') &&
      html.includes('id="contact-privacy"'), route + ": missing office review link or contact notice");
    check(html.includes("0x150329d2ee717097%3A0x96c242eaa23b745e") &&
      html.includes("!1s" + lang + "!2sil"), route + ": incorrect office map embed");
  }
  const navigation = [...html.matchAll(/<(header|footer) class="site-(?:header|footer)[^"]*"[^>]*>([\s\S]*?)<\/\1>/g)];
  check(navigation.length === 2, route + ": expected the site header and footer");
  for (const region of navigation) {
    const count = region[2].split('href="' + directory + '"').length - 1;
    check(count >= (region[1] === "header" ? 2 : 1), route + ": missing directory in " + region[1]);
  }
  for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)) {
    const url = new URL(href, SITE_ORIGIN + route);
    if (url.origin !== SITE_ORIGIN) continue;
    const target = pages.get(url.pathname);
    check(target && (!url.hash || target.includes('id="' + url.hash.slice(1) + '"')),
      route + ": broken internal link " + href);
  }
  for (const [, file] of html.matchAll(/(?:src|srcSet|href)="(\/[^"]+\.[a-z0-9]+)"/gi)) {
    check(fs.existsSync(path.join(buildDir, file)), route + ": missing asset " + file);
  }
}

// Validate robots.txt
const robotsPath = path.join(buildDir, "robots.txt");
check(fs.existsSync(robotsPath), "Missing build/robots.txt");
if (fs.existsSync(robotsPath)) {
  const robots = fs.readFileSync(robotsPath, "utf8");
  for (const bot of [
    "Googlebot",
    "Google-Extended",
    "Bingbot",
    "OAI-SearchBot",
    "GPTBot",
    "PerplexityBot",
    "ClaudeBot",
    "Claude-SearchBot",
    "Applebot",
  ]) {
    check(robots.includes(`User-agent: ${bot}`), `robots.txt missing ${bot}`);
  }
  check(
    robots.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`),
    "robots.txt missing Sitemap URL"
  );
}

// Validate sitemap.xml
const sitemapPath = path.join(buildDir, "sitemap.xml");
check(fs.existsSync(sitemapPath), "Missing build/sitemap.xml");
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, "utf8");
  const entriesByUrl = new Map(
    [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => [
      entry.match(/<loc>([^<]+)<\/loc>/)?.[1],
      entry,
    ])
  );
  check(
    entriesByUrl.size === routes.length,
    `sitemap.xml has ${entriesByUrl.size} distinct URLs, expected ${routes.length}`
  );
  for (const entry of routes) {
    const url = `${SITE_ORIGIN}${entry.path}`;
    const xml = entriesByUrl.get(url);
    check(Boolean(xml), `sitemap.xml missing ${url}`);
    if (!xml) continue;
    check(
      xml.includes(`<lastmod>${getContentModified(entry.path)}</lastmod>`),
      `sitemap.xml: lastmod mismatch for ${url}`
    );
    for (const [language, alternateUrl] of alternates(entry)) {
      check(
        xml.includes(`hreflang="${language}" href="${alternateUrl}"`),
        `sitemap.xml: wrong ${language} alternate for ${url}`
      );
    }
  }
}

// Validate llms.txt, llms-full.txt, feed.xml, manifest, PNG icons, IndexNow key, 404.html
for (const extra of [
  "llms.txt",
  "llms-full.txt",
  "feed.xml",
  "site.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
  `${INDEXNOW_KEY}.txt`,
  "404.html",
]) {
  check(fs.existsSync(path.join(buildDir, extra)), `Missing build/${extra}`);
}

const feedPath = path.join(buildDir, "feed.xml");
if (fs.existsSync(feedPath)) {
  const feed = fs.readFileSync(feedPath, "utf8");
  const articles = routes.filter((entry) => entry.articleId);
  const items = [...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)];
  check(items.length === articles.length, `feed.xml expected ${articles.length} items`);
  for (const article of articles) {
    const link = `${SITE_ORIGIN}${article.path}`;
    check(
      items.some(([, item]) => item.includes(`<link>${link}</link>`)),
      `feed.xml missing ${link}`
    );
  }
}

const keyPath = path.join(buildDir, `${INDEXNOW_KEY}.txt`);
if (fs.existsSync(keyPath)) {
  const keyText = fs.readFileSync(keyPath, "utf8").trim();
  check(keyText === INDEXNOW_KEY, "IndexNow key file content mismatch");
}

if (errors.length > 0) {
  console.error(`SEO/GEO validation FAILED with ${errors.length} issue(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `SEO/GEO A-Z validation PASSED: ${routes.length} bilingual HTML pages, valid JSON-LD, guide directories, FAQs, navigation, internal links and local assets, robots.txt, sitemap.xml, llms.txt, llms-full.txt, IndexNow key, and 404.html.`
);
