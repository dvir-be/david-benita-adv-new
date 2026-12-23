import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App";
import {
  INDEXNOW_KEY,
  SITE_LAST_UPDATED,
  SITE_ORIGIN,
  buildRoutePath,
  getAllRouteEntries,
} from "./config/routes";
import { getRouteSeoMeta } from "./config/seoMeta";
import { getLocaleBundle } from "./data/localeBundle";

export function renderRouteHtml(routePath) {
  return renderToString(<App initialPath={routePath} isSsr />);
}

export {
  INDEXNOW_KEY,
  SITE_LAST_UPDATED,
  SITE_ORIGIN,
  buildRoutePath,
  getAllRouteEntries,
  getLocaleBundle,
  getRouteSeoMeta,
};

export { getContentModified } from "./config/contentRevisions";
export { getGuideSources } from "./data/guideSources";
