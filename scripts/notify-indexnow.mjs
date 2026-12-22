import {
  INDEXNOW_KEY,
  SITE_ORIGIN,
  getAllRouteEntries,
} from "../src/config/routes.js";

function extractUrlsFromSitemap(xml) {
  const matches = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)];
  return matches.map((m) => m[1].trim()).filter(Boolean);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function probeLiveDeploy(origin, expectedUrls) {
  const bust = Date.now();
  const keyUrl = `${origin}/${INDEXNOW_KEY}.txt?v=${bust}`;
  const sitemapUrl = `${origin}/sitemap.xml?v=${bust}`;

  let keyOk = false;
  let networkError = null;

  try {
    const keyRes = await fetch(keyUrl, {
      headers: { "User-Agent": "DavidBenitaAutoIndexer/1.0" },
    });
    if (keyRes.ok) {
      const text = (await keyRes.text()).trim();
      keyOk = text === INDEXNOW_KEY;
    }
  } catch (err) {
    networkError = err;
  }

  if (!keyOk) {
    return {
      ready: false,
      reason: networkError
        ? `DNS or host unreachable (${networkError.cause?.code || networkError.message})`
        : `IndexNow key file (${origin}/${INDEXNOW_KEY}.txt) not live yet`,
      urls: [],
    };
  }

  try {
    const smRes = await fetch(sitemapUrl, {
      headers: { "User-Agent": "DavidBenitaAutoIndexer/1.0" },
    });
    if (!smRes.ok) {
      return {
        ready: false,
        reason: `sitemap.xml returned HTTP ${smRes.status}`,
        urls: [],
      };
    }

    const xml = await smRes.text();
    const liveUrls = extractUrlsFromSitemap(xml);
    const liveSet = new Set(liveUrls);
    const missing = expectedUrls.filter((u) => !liveSet.has(u));

    if (missing.length > 0) {
      return {
        ready: false,
        reason: `sitemap.xml still serving previous deploy (${missing.length} new route(s) missing)`,
        urls: liveUrls,
      };
    }

    return { ready: true, reason: "ok", urls: liveUrls };
  } catch (err) {
    return {
      ready: false,
      reason: `Failed to fetch sitemap.xml (${err.message})`,
      urls: [],
    };
  }
}

async function main() {
  const waitMode = process.argv.includes("--wait");
  const origin = (process.env.SITE_URL || SITE_ORIGIN).replace(/\/+$/, "");
  const host = new URL(origin).host;
  const keyLocation = `${origin}/${INDEXNOW_KEY}.txt`;
  const expectedUrls = getAllRouteEntries().map((r) => `${origin}${r.path}`);

  const maxAttempts = waitMode ? 12 : 1;
  const delayMs = 15000;
  let lastResult = { ready: false, reason: "not started", urls: [] };

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    lastResult = await probeLiveDeploy(origin, expectedUrls);
    console.log(
      `Attempt ${attempt}/${maxAttempts}: ${lastResult.ready ? "READY" : lastResult.reason}`
    );
    if (lastResult.ready) break;
    if (attempt < maxAttempts) {
      await sleep(delayMs);
    }
  }

  if (!lastResult.ready) {
    console.log(
      `Live deploy for ${origin} is not ready yet (${lastResult.reason}). Skipping IndexNow POST until DNS and Vercel deploy finish.`
    );
    return;
  }

  const urls = lastResult.urls;
  console.log(
    `Verified live key file and all ${expectedUrls.length} expected URLs in ${origin}/sitemap.xml.`
  );

  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation,
    urlList: urls,
  };

  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  if (response.ok || response.status === 202) {
    console.log(
      `IndexNow accepted ${urls.length} URLs for ${host} (HTTP ${response.status}). Bing, ChatGPT Search, Copilot, and IndexNow partners notified.`
    );
  } else {
    const body = await response.text();
    throw new Error(
      `IndexNow submission failed (HTTP ${response.status}): ${body}`
    );
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
