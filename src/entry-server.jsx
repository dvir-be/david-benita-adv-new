import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App";
import {
  DEPARTMENT_SLUGS,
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
  DEPARTMENT_SLUGS,
  SITE_ORIGIN,
  buildRoutePath,
  getAllRouteEntries,
  getLocaleBundle,
  getRouteSeoMeta,
};
