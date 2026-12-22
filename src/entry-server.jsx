import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App";
import {
  ARTICLE_SLUGS,
  DEPARTMENT_SLUGS,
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
  ARTICLE_SLUGS,
  DEPARTMENT_SLUGS,
  INDEXNOW_KEY,
  SITE_LAST_UPDATED,
  SITE_ORIGIN,
  buildRoutePath,
  getAllRouteEntries,
  getLocaleBundle,
  getRouteSeoMeta,
};
