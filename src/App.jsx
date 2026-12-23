import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  buildRoutePath,
  getRuntimeSiteOrigin,
  parseLocationRoute,
} from "./config/routes";
import { getRouteSeoMeta } from "./config/seoMeta";
import { getLocaleBundle } from "./data/localeBundle";
import { LocaleProvider } from "./context/LocaleContext";
import { VIEW_TRANSITION } from "./lib/motion";
import { trackLeadEvent } from "./lib/analytics";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { PracticeAreas } from "./components/PracticeAreas";
import { About } from "./components/About";
import { Process } from "./components/Process";
import { Testimonials } from "./components/Testimonials";
import { GuideLibrary } from "./components/GuideLibrary";
import { FAQ } from "./components/FAQ";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { PracticeGuideView } from "./components/PracticeGuideView";
import { ArticleGuideView } from "./components/ArticleGuideView";
import {
  AccessibilityModal,
  AccessibilityTools,
} from "./components/AccessibilityModal";

function parseSectionFromHash(hashValue) {
  const match = /^#([a-z0-9-]+)$/i.exec(String(hashValue || ""));
  return match ? match[1] : null;
}

function getInitialRoute(initialPath) {
  if (typeof initialPath === "string") {
    return parseLocationRoute(initialPath, "");
  }
  if (typeof window !== "undefined") {
    return parseLocationRoute(window.location.pathname, window.location.hash);
  }
  return { lang: "he", guideId: null, articleId: null, isLegacyHash: false };
}

export default function App({ initialPath = null, isSsr = false }) {
  const initialRoute = getInitialRoute(initialPath);
  const initialBundle = getLocaleBundle(initialRoute.lang);

  const [lang, setLang] = useState(initialRoute.lang);
  const [activeGuideId, setActiveGuideId] = useState(initialRoute.guideId);
  const [activeArticleId, setActiveArticleId] = useState(
    initialRoute.articleId
  );
  const [selectedCaseType, setSelectedCaseType] = useState(
    initialBundle.caseTypeOptions[0]
  );
  const [contactPrefill, setContactPrefill] = useState(null);
  const [a11yOpen, setA11yOpen] = useState(false);

  const pageContainerRef = useRef(null);
  const a11yOpenerRef = useRef(null);
  const pendingScrollRef = useRef(null);
  const langRef = useRef(lang);
  langRef.current = lang;
  const bundle = getLocaleBundle(lang);
  const article = bundle.articles[activeArticleId];
  const topic = article?.consultationTopic || article?.caseType || bundle.guides[activeGuideId]?.caseType;
  const message = topic
    ? [bundle.ui.waGreeting, bundle.ui.guideNoteEmptyPrefix + " " + topic + ".", bundle.ui.guideNoteEmptySuffix].join("\n")
    : null;
  const isInnerView = Boolean(activeGuideId || activeArticleId);

  const openAccessibility = useCallback((e) => {
    a11yOpenerRef.current = e?.currentTarget || document.activeElement;
    setA11yOpen(true);
  }, []);
  const closeAccessibility = useCallback(() => setA11yOpen(false), []);
  const clearContactPrefill = useCallback(() => setContactPrefill(null), []);

  // Upgrade legacy #area/<id> links into clean canonical paths on load
  useEffect(() => {
    const parsed = parseLocationRoute(
      window.location.pathname,
      window.location.hash
    );
    if (parsed.isLegacyHash && parsed.guideId) {
      const cleanPath = buildRoutePath(parsed.lang, parsed.guideId, null);
      window.history.replaceState(null, "", cleanPath);
      if (parsed.lang !== langRef.current) {
        const nextBundle = getLocaleBundle(parsed.lang);
        setLang(parsed.lang);
        setSelectedCaseType(nextBundle.caseTypeOptions[0]);
        setContactPrefill(null);
      }
      setActiveArticleId(null);
      setActiveGuideId(parsed.guideId);
    }
  }, []);

  // Keep <html lang>, <title>, meta, canonical, hreflang & OG synced
  useEffect(() => {
    const runtimeOrigin = getRuntimeSiteOrigin();
    const seo = getRouteSeoMeta(
      lang,
      activeGuideId,
      activeArticleId,
      runtimeOrigin
    );
    document.documentElement.lang = seo.lang;
    document.documentElement.dir = seo.dir;
    document.title = seo.title;
    const structuredData = document.querySelector('script[type="application/ld+json"]');
    if (structuredData) structuredData.textContent = JSON.stringify(seo.jsonLd);

    const setMeta = (selector, attr, val) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, val);
    };

    setMeta('meta[name="description"]', "content", seo.description);
    setMeta('link[rel="canonical"]', "href", seo.canonicalUrl);
    setMeta('link[rel="alternate"][hreflang="he-IL"]', "href", seo.heUrl);
    setMeta('link[rel="alternate"][hreflang="ar-IL"]', "href", seo.arUrl);
    setMeta('link[rel="alternate"][hreflang="x-default"]', "href", seo.heUrl);
    setMeta('meta[property="og:type"]', "content", seo.ogType || "website");
    setMeta('meta[property="og:url"]', "content", seo.canonicalUrl);
    setMeta('meta[property="og:locale"]', "content", seo.ogLocale);
    setMeta(
      'meta[property="og:locale:alternate"]',
      "content",
      seo.ogLocaleAlternate
    );
    setMeta('meta[property="og:site_name"]', "content", seo.siteName);
    setMeta('meta[property="og:image:alt"]', "content", seo.ogImageAlt);
    setMeta('meta[name="twitter:title"]', "content", seo.title);
    setMeta('meta[name="twitter:description"]', "content", seo.description);
    setMeta('meta[property="og:title"]', "content", seo.title);
    setMeta('meta[property="og:description"]', "content", seo.description);
  }, [lang, activeGuideId, activeArticleId]);

  const flushPendingScroll = useCallback(() => {
    const target = pendingScrollRef.current;
    if (!target) return;

    window.requestAnimationFrame(() => {
      const current = pendingScrollRef.current;
      if (!current) return;

      if (current.scrollToTop) {
        const heroHeading = document.getElementById("hero-title");
        if (!heroHeading) return;
        window.scrollTo({ top: 0, behavior: "auto" });
        if (current.focusHero) {
          heroHeading.focus({ preventScroll: true });
        }
        pendingScrollRef.current = null;
        return;
      }

      const targetEl = document.getElementById(current.sectionId);
      if (!targetEl) return;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      targetEl.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
      });

      if (current.focusInputId) {
        const inputEl = document.getElementById(current.focusInputId);
        inputEl?.focus({ preventScroll: true });
      }
      pendingScrollRef.current = null;
    });
  }, []);

  useEffect(() => {
    const syncFromLocation = () => {
      const parsed = parseLocationRoute(
        window.location.pathname,
        window.location.hash
      );
      if (langRef.current !== parsed.lang) {
        const nextBundle = getLocaleBundle(parsed.lang);
        setLang(parsed.lang);
        setSelectedCaseType(nextBundle.caseTypeOptions[0]);
        setContactPrefill(null);
      }
      setActiveGuideId(parsed.guideId);
      setActiveArticleId(parsed.articleId);

      if (parsed.isLegacyHash && parsed.guideId) {
        const cleanPath = buildRoutePath(parsed.lang, parsed.guideId, null);
        window.history.replaceState(null, "", cleanPath);
        pendingScrollRef.current = null;
        return;
      }

      if (!parsed.guideId && !parsed.articleId) {
        const sectionId = parseSectionFromHash(window.location.hash);
        pendingScrollRef.current = sectionId
          ? { sectionId, focusInputId: null }
          : { scrollToTop: true, focusHero: false };
        flushPendingScroll();
      } else {
        pendingScrollRef.current = null;
      }
    };

    window.addEventListener("popstate", syncFromLocation);
    window.addEventListener("hashchange", syncFromLocation);
    return () => {
      window.removeEventListener("popstate", syncFromLocation);
      window.removeEventListener("hashchange", syncFromLocation);
    };
  }, [flushPendingScroll]);

  useEffect(() => {
    if (!isInnerView) {
      flushPendingScroll();
    }
  }, [isInnerView, flushPendingScroll]);

  useEffect(() => {
    const el = pageContainerRef.current;
    if (!el) return;
    el.inert = a11yOpen;
    if (!a11yOpen) {
      const opener = a11yOpenerRef.current;
      a11yOpenerRef.current = null;
      if (opener && opener.isConnected && typeof opener.focus === "function") {
        opener.focus();
      }
    }
    return () => {
      el.inert = false;
    };
  }, [a11yOpen]);

  const handleOpenGuide = useCallback(
    (guideId) => {
      const normalized = String(guideId || "").toLowerCase();
      if (!bundle.guides[normalized]) return;
      pendingScrollRef.current = null;
      setActiveArticleId(null);
      setActiveGuideId(normalized);
      const targetPath = buildRoutePath(lang, normalized, null);
      if (window.location.pathname !== targetPath || window.location.hash) {
        window.history.pushState(null, "", targetPath);
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    },
    [bundle.guides, lang]
  );

  const handleOpenArticle = useCallback(
    (articleId) => {
      const normalized = String(articleId || "").toLowerCase();
      if (!bundle.articles[normalized]) return;
      pendingScrollRef.current = null;
      setActiveGuideId(null);
      setActiveArticleId(normalized);
      const targetPath = buildRoutePath(lang, null, normalized);
      if (window.location.pathname !== targetPath || window.location.hash) {
        window.history.pushState(null, "", targetPath);
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    },
    [bundle.articles, lang]
  );

  const handleGoHome = useCallback(() => {
    pendingScrollRef.current = { scrollToTop: true, focusHero: true };
    setActiveGuideId(null);
    setActiveArticleId(null);
    const homePath = buildRoutePath(lang, null, null);
    if (window.location.pathname !== homePath || window.location.hash) {
      window.history.pushState(null, "", homePath);
    }
    flushPendingScroll();
  }, [flushPendingScroll, lang]);

  const handleNavigateSection = useCallback(
    (sectionId) => {
      pendingScrollRef.current = { sectionId, focusInputId: null };
      setActiveGuideId(null);
      setActiveArticleId(null);
      const targetUrl = `${buildRoutePath(lang, null, null)}#${sectionId}`;
      if (`${window.location.pathname}${window.location.hash}` !== targetUrl) {
        window.history.pushState(null, "", targetUrl);
      }
      flushPendingScroll();
    },
    [flushPendingScroll, lang]
  );

  const handleSwitchLanguage = useCallback(
    (nextLang) => {
      if (nextLang === lang) return;
      const nextBundle = getLocaleBundle(nextLang);
      const currentArea = bundle.practiceAreas.find(
        (a) => a.title === selectedCaseType
      );
      const mappedArea = currentArea
        ? nextBundle.practiceAreas.find((a) => a.id === currentArea.id)
        : null;

      setLang(nextLang);
      setSelectedCaseType(
        mappedArea ? mappedArea.title : nextBundle.caseTypeOptions[0]
      );
      setContactPrefill(null);
      trackLeadEvent("language_switch", { from: lang, to: nextLang });

      const targetPath = buildRoutePath(nextLang, activeGuideId, activeArticleId);
      const hashKeep = !activeGuideId ? window.location.hash : "";
      window.history.pushState(null, "", `${targetPath}${hashKeep}`);
    },
    [
      activeArticleId,
      activeGuideId,
      bundle.practiceAreas,
      lang,
      selectedCaseType,
    ]
  );

  const handleProceedToEmail = useCallback(
    (payload) => {
      if (payload.caseType) {
        setSelectedCaseType(payload.caseType);
      }
      trackLeadEvent("consultation_start", { lang, source: window.location.pathname });
      setContactPrefill({ ...payload, sourcePath: window.location.pathname, token: Date.now() });
      pendingScrollRef.current = {
        sectionId: "contact",
        focusInputId: "f-name",
      };
      setActiveGuideId(null);
      setActiveArticleId(null);
      const targetUrl = `${buildRoutePath(lang, null, null)}#contact`;
      if (`${window.location.pathname}${window.location.hash}` !== targetUrl) {
        window.history.pushState(null, "", targetUrl);
      }
      flushPendingScroll();
    },
    [flushPendingScroll, lang]
  );

  const handleSkipToMain = useCallback((e) => {
    e.preventDefault();
    const mainEl = document.getElementById("main-content");
    if (!mainEl) return;
    mainEl.scrollIntoView({ behavior: "auto" });
    mainEl.focus({ preventScroll: true });
  }, []);

  return (
    <LocaleProvider lang={lang}>
      <MotionConfig reducedMotion={isSsr ? "always" : "user"}>
        <div id="top">
          <div
            ref={pageContainerRef}
            aria-hidden={a11yOpen ? "true" : undefined}
          >
            <a
              href="#main-content"
              className="skip-link"
              onClick={handleSkipToMain}
            >
              {bundle.ui.skipToMain}
            </a>

            <Header
              message={message}
              activeGuideId={activeGuideId}
              activeArticleId={activeArticleId}
              onNavigateSection={handleNavigateSection}
              onGoHome={handleGoHome}
              onSwitchLanguage={handleSwitchLanguage}
            />

            <main id="main-content" tabIndex={-1}>
              <AnimatePresence
                mode="wait"
                initial={false}
                onExitComplete={flushPendingScroll}
              >
                {activeArticleId ? (
                  <ArticleGuideView
                    key={`article-${lang}-${activeArticleId}`}
                    articleId={activeArticleId}
                    isSsr={isSsr}
                    onSelectGuide={handleOpenGuide}
                    onSelectArticle={handleOpenArticle}
                    onBackHome={handleGoHome}
                    onConsultWithSummary={handleProceedToEmail}
                  />
                ) : activeGuideId === "guides" ? (
                  <GuideLibrary key={lang + "-library"} onOpenArticle={handleOpenArticle} />
                ) : activeGuideId ? (
                  <PracticeGuideView
                    key={`guide-${lang}-${activeGuideId}`}
                    guideId={activeGuideId}
                    isSsr={isSsr}
                    onSelectGuide={handleOpenGuide}
                    onSelectArticle={handleOpenArticle}
                    onBackHome={handleGoHome}
                    onConsultWithSummary={handleProceedToEmail}
                  />
                ) : (
                  <motion.div
                    key={`home-level-1-${lang}`}
                    initial={isSsr ? false : { opacity: 0.94 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={VIEW_TRANSITION}
                  >
                    <Hero
                      isSsr={isSsr}
                      selectedCaseType={selectedCaseType}
                      onSelectCaseType={setSelectedCaseType}
                      onProceedToEmail={handleProceedToEmail}
                    />
                    <PracticeAreas
                      onSelectCaseType={setSelectedCaseType}
                      onOpenGuide={handleOpenGuide}
                    />
                    <GuideLibrary compact onOpenArticle={handleOpenArticle} />
                    <About />
                    <Process />
                    <Testimonials />
                    <FAQ />
                    <Contact
                      selectedCaseType={selectedCaseType}
                      onSelectCaseType={setSelectedCaseType}
                      prefill={contactPrefill}
                      onPrefillConsumed={clearContactPrefill}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            <Footer
              activeGuideId={isInnerView ? "inner" : null}
              onNavigateSection={handleNavigateSection}
              a11yOpen={a11yOpen}
              onOpenAccessibility={openAccessibility}
            />

            <AccessibilityTools message={message} open={a11yOpen} onOpen={openAccessibility} />
          </div>

          <AccessibilityModal open={a11yOpen} onClose={closeAccessibility} />
        </div>
      </MotionConfig>
    </LocaleProvider>
  );
}
