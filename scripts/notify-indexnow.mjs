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

async function probeLiveDeploy(origin, expectedUrls, expectedRevision) {
  const bust = Date.now();
  const fetchLive = (path) => fetch(`${origin}${path}?v=${bust}`, {
    headers: { "User-Agent": "DavidBenitaAutoIndexer/1.0" },
    signal: AbortSignal.timeout(12000),
  });

  try {
    if (expectedRevision) {
      const revision = await fetchLive("/deploy-revision.txt");
      if (!revision.ok || (await revision.text()).trim() !== expectedRevision) {
        return { ready: false, reason: "expected Git commit is not live", urls: [] };
      }
    }

    const keyRes = await fetchLive(`/${INDEXNOW_KEY}.txt`);
    if (!keyRes.ok || (await keyRes.text()).trim() !== INDEXNOW_KEY) {
      return { ready: false, reason: "IndexNow key file is not live", urls: [] };
    }

    const smRes = await fetchLive("/sitemap.xml");
    if (!smRes.ok) {
      return { ready: false, reason: `sitemap.xml returned HTTP ${smRes.status}`, urls: [] };
    }

    const xml = await smRes.text();
    const liveUrls = extractUrlsFromSitemap(xml);
    const liveSet = new Set(liveUrls);
    const missing = expectedUrls.filter((u) => !liveSet.has(u));

    if (missing.length > 0) {
      return {
        ready: false,
        reason: `sitemap.xml is missing ${missing.length} expected route(s)`,
        urls: liveUrls,
      };
    }

    return { ready: true, reason: "ok", urls: liveUrls };
  } catch (err) {
    return {
      ready: false,
      reason: `Production check failed (${err.message})`,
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

  const expectedRevision = process.env.EXPECTED_DEPLOY_SHA;
  const maxAttempts = waitMode ? 24 : 1;
  const delayMs = 15000;
  let lastResult = { ready: false, reason: "not started", urls: [] };

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    lastResult = await probeLiveDeploy(origin, expectedUrls, expectedRevision);
    console.log(
      `Attempt ${attempt}/${maxAttempts}: ${lastResult.ready ? "READY" : lastResult.reason}`
    );
    if (lastResult.ready) break;
    if (attempt < maxAttempts) {
      await sleep(delayMs);
    }
  }

  if (!lastResult.ready) {
    throw new Error(`Live deploy for ${origin} is not ready (${lastResult.reason}).`);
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
    signal: AbortSignal.timeout(12000),
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  if (response.status === 200) {
    console.log(`IndexNow accepted ${urls.length} URLs for ${host} (HTTP 200).`);
  } else if (response.status === 202) {
    console.log(`IndexNow received ${urls.length} URLs for ${host}. Key validation is pending (HTTP 202).`);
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
