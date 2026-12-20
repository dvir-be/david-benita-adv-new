import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { CASE_TYPE_OPTIONS } from "./data/siteData";
import { PRACTICE_GUIDES } from "./data/practiceGuides";
import { VIEW_TRANSITION } from "./lib/motion";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { PracticeAreas } from "./components/PracticeAreas";
import { About } from "./components/About";
import { Process } from "./components/Process";
import { Testimonials } from "./components/Testimonials";
import { FAQ } from "./components/FAQ";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { PracticeGuideView } from "./components/PracticeGuideView";
import {
  AccessibilityModal,
  AccessibilityTools,
} from "./components/AccessibilityModal";

function parseGuideFromHash(hashValue) {
  const match = /^#area\/([a-z0-9-]+)$/i.exec(String(hashValue || ""));
  if (match) {
    const normalized = match[1].toLowerCase();
    if (PRACTICE_GUIDES[normalized]) {
      return normalized;
    }
  }
  return null;
}

function parseSectionFromHash(hashValue) {
  const match = /^#([a-z0-9-]+)$/i.exec(String(hashValue || ""));
  return match ? match[1] : null;
}

export default function App() {
  const [selectedCaseType, setSelectedCaseType] = useState(
    CASE_TYPE_OPTIONS[0]
  );
  const [activeGuideId, setActiveGuideId] = useState(() =>
    parseGuideFromHash(window.location.hash)
  );
  const [contactPrefill, setContactPrefill] = useState(null);
  const [a11yOpen, setA11yOpen] = useState(false);
  const pageContainerRef = useRef(null);
  const a11yOpenerRef = useRef(null);
  const pendingScrollRef = useRef(null);

  const openAccessibility = useCallback((e) => {
    a11yOpenerRef.current = e?.currentTarget || document.activeElement;
    setA11yOpen(true);
  }, []);
  const closeAccessibility = useCallback(() => setA11yOpen(false), []);
  const clearContactPrefill = useCallback(() => setContactPrefill(null), []);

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
      const nextGuide = parseGuideFromHash(window.location.hash);
      setActiveGuideId(nextGuide);
      if (!nextGuide) {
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
    if (!activeGuideId) {
      flushPendingScroll();
    }
  }, [activeGuideId, flushPendingScroll]);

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

  const handleOpenGuide = useCallback((guideId) => {
    const normalized = String(guideId || "").toLowerCase();
    if (!PRACTICE_GUIDES[normalized]) return;
    pendingScrollRef.current = null;
    setActiveGuideId(normalized);
    const targetHash = `#area/${normalized}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, "", targetHash);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const handleGoHome = useCallback(() => {
    pendingScrollRef.current = { scrollToTop: true, focusHero: true };
    setActiveGuideId(null);
    if (window.location.hash) {
      window.history.pushState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
    flushPendingScroll();
  }, [flushPendingScroll]);

  const handleNavigateSection = useCallback(
    (sectionId) => {
      pendingScrollRef.current = { sectionId, focusInputId: null };
      setActiveGuideId(null);
      const targetHash = `#${sectionId}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, "", targetHash);
      }
      flushPendingScroll();
    },
    [flushPendingScroll]
  );

  const handleProceedToEmail = useCallback(
    (payload) => {
      if (payload.caseType) {
        setSelectedCaseType(payload.caseType);
      }
      setContactPrefill({ ...payload, token: Date.now() });
      pendingScrollRef.current = {
        sectionId: "contact",
        focusInputId: "f-name",
      };
      setActiveGuideId(null);
      if (window.location.hash !== "#contact") {
        window.history.pushState(null, "", "#contact");
      }
      flushPendingScroll();
    },
    [flushPendingScroll]
  );

  const handleSkipToMain = useCallback((e) => {
    e.preventDefault();
    const mainEl = document.getElementById("main-content");
    if (!mainEl) return;
    mainEl.scrollIntoView({ behavior: "auto" });
    mainEl.focus({ preventScroll: true });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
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
            דלגו לתוכן הראשי
          </a>

          <Header
            activeGuideId={activeGuideId}
            onNavigateSection={handleNavigateSection}
            onGoHome={handleGoHome}
          />

          <main id="main-content" tabIndex={-1}>
            <AnimatePresence
              mode="wait"
              initial={false}
              onExitComplete={flushPendingScroll}
            >
              {activeGuideId ? (
                <PracticeGuideView
                  key={`guide-${activeGuideId}`}
                  guideId={activeGuideId}
                  onSelectGuide={handleOpenGuide}
                  onBackHome={handleGoHome}
                  onConsultWithSummary={handleProceedToEmail}
                />
              ) : (
                <motion.div
                  key="home-level-1"
                  initial={{ opacity: 0.92 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={VIEW_TRANSITION}
                >
                  <Hero
                    selectedCaseType={selectedCaseType}
                    onSelectCaseType={setSelectedCaseType}
                    onProceedToEmail={handleProceedToEmail}
                  />
                  <PracticeAreas
                    onSelectCaseType={setSelectedCaseType}
                    onOpenGuide={handleOpenGuide}
                  />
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
            activeGuideId={activeGuideId}
            onNavigateSection={handleNavigateSection}
            a11yOpen={a11yOpen}
            onOpenAccessibility={openAccessibility}
          />

          <AccessibilityTools open={a11yOpen} onOpen={openAccessibility} />
        </div>

        <AccessibilityModal open={a11yOpen} onClose={closeAccessibility} />
      </div>
    </MotionConfig>
  );
}
