import React, { useCallback, useEffect, useRef, useState } from "react";
import { CASE_TYPE_OPTIONS } from "./data/siteData";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { PracticeAreas } from "./components/PracticeAreas";
import { About } from "./components/About";
import { Process } from "./components/Process";
import { Testimonials } from "./components/Testimonials";
import { FAQ } from "./components/FAQ";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import {
  AccessibilityModal,
  AccessibilityTools,
} from "./components/AccessibilityModal";

export default function App() {
  const [selectedCaseType, setSelectedCaseType] = useState(
    CASE_TYPE_OPTIONS[0]
  );
  const [a11yOpen, setA11yOpen] = useState(false);
  const pageContainerRef = useRef(null);
  const a11yOpenerRef = useRef(null);

  const openAccessibility = useCallback((e) => {
    a11yOpenerRef.current = e?.currentTarget || document.activeElement;
    setA11yOpen(true);
  }, []);
  const closeAccessibility = useCallback(() => setA11yOpen(false), []);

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

  return (
    <div id="top">
      <div
        ref={pageContainerRef}
        aria-hidden={a11yOpen ? "true" : undefined}
      >
        <a href="#main-content" className="skip-link">
          דלגו לתוכן הראשי
        </a>

        <Header />

        <main id="main-content">
          <Hero
            selectedCaseType={selectedCaseType}
            onSelectCaseType={setSelectedCaseType}
          />
          <PracticeAreas onSelectCaseType={setSelectedCaseType} />
          <About />
          <Process />
          <Testimonials />
          <FAQ />
          <Contact
            selectedCaseType={selectedCaseType}
            onSelectCaseType={setSelectedCaseType}
          />
        </main>

        <Footer
          a11yOpen={a11yOpen}
          onOpenAccessibility={openAccessibility}
        />

        <AccessibilityTools open={a11yOpen} onOpen={openAccessibility} />
      </div>

      <AccessibilityModal open={a11yOpen} onClose={closeAccessibility} />
    </div>
  );
}
