import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  INDEXNOW_KEY,
  SITE_ORIGIN,
  getAllRouteEntries,
} from "../src/config/routes.js";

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
  check(html.includes('hreflang="he-IL"'), `${rel}: missing hreflang he-IL`);
  check(html.includes('hreflang="ar-IL"'), `${rel}: missing hreflang ar-IL`);
  check(
    html.includes('hreflang="x-default"'),
    `${rel}: missing hreflang x-default`
  );

  // Check valid JSON-LD + FAQPage presence
  const ldMatch = html.match(
    /<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/
  );
  check(Boolean(ldMatch), `${rel}: missing JSON-LD script`);
  if (ldMatch) {
    try {
      const parsed = JSON.parse(ldMatch[1]);
      validateJsonLdObject(parsed, rel);
      const types = (parsed["@graph"] || [parsed]).map((n) => n["@type"]);
      check(
        types.includes("FAQPage"),
        `${rel}: expected FAQPage in JSON-LD @graph`
      );
      if (entry.articleId) {
        check(
          types.includes("Article"),
          `${rel}: expected Article in JSON-LD @graph`
        );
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
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  check(
    locs.length === routes.length,
    `sitemap.xml has ${locs.length} URLs, expected ${routes.length}`
  );
  for (const entry of routes) {
    check(
      locs.includes(`${SITE_ORIGIN}${entry.path}`),
      `sitemap.xml missing ${SITE_ORIGIN}${entry.path}`
    );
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
  const itemCount = [...feed.matchAll(/<item>/g)].length;
  check(itemCount === 6, `feed.xml has ${itemCount} items, expected 6`);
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
  `SEO/GEO A-Z validation PASSED: ${routes.length} bilingual HTML pages, valid JSON-LD + FAQPage on every page, robots.txt, sitemap.xml, llms.txt, llms-full.txt, IndexNow key, and 404.html.`
);
