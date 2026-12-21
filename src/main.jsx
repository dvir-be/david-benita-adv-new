import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/main.css";
import App from "./App";

const rootEl = document.getElementById("root");
const initialPath =
  typeof window !== "undefined" ? window.location.pathname : "/";

const appTree = (
  <React.StrictMode>
    <App initialPath={initialPath} />
  </React.StrictMode>
);

if (rootEl.firstElementChild) {
  hydrateRoot(rootEl, appTree);
} else {
  createRoot(rootEl).render(appTree);
}
