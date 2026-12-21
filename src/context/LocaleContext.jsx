import React, { createContext, useContext } from "react";
import { getLocaleBundle } from "../data/localeBundle";

const LocaleContext = createContext(getLocaleBundle("he"));

export function LocaleProvider({ lang, children }) {
  const bundle = getLocaleBundle(lang);
  return (
    <LocaleContext.Provider value={bundle}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
