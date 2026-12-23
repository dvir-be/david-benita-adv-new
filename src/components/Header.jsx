import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Globe, Menu, Phone, X } from "lucide-react";
import { buildRoutePath } from "../config/routes";
import { buildWhatsAppUrl } from "../data/siteData";
import { useLocale } from "../context/LocaleContext";
import { trackLeadEvent } from "../lib/analytics";
import { WhatsAppIcon } from "./Icons";
import { FirmLogo } from "./FirmLogo";

export function Header({
  activeGuideId,
  activeArticleId = null,
  message,
  onNavigateSection,
  onGoHome,
  onSwitchLanguage,
}) {
  const isInner = Boolean(activeGuideId || activeArticleId);
  const { lang, firm, navLinks, ui } = useLocale();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const menuBtnRef = useRef(null);
  const firstDrawerLinkRef = useRef(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1341px)");
    const handleResize = (e) => {
      if (e.matches) setMenuOpen(false);
    };
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", handleResize);
      return () => mq.removeEventListener("change", handleResize);
    }
    mq.addListener(handleResize);
    return () => mq.removeListener(handleResize);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    firstDrawerLinkRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };

    const onPointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [menuOpen]);

  const homePath = buildRoutePath(lang, null, null);
  const altLang = lang === "ar" ? "he" : "ar";
  const altPath = buildRoutePath(altLang, activeGuideId, activeArticleId);

  const handleBrandClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    setMenuOpen(false);
    if (isInner) {
      e.preventDefault();
      onGoHome();
    }
  };

  const handleNavClick = (e, href) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    setMenuOpen(false);
    if (isInner && href.startsWith("#")) {
      e.preventDefault();
      onNavigateSection(href.replace(/^#/, ""));
    }
  };

  const handleLangClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setMenuOpen(false);
    onSwitchLanguage(altLang);
  };

  const waUrl = buildWhatsAppUrl(message, firm.whatsappDefaultText);

  return (
    <header
      ref={headerRef}
      className={`site-header${scrolled ? " scrolled" : ""}`}
    >
      <div className="container header-inner">
        <a
          href={isInner ? homePath : "#top"}
          className="brand-mark"
          onClick={handleBrandClick}
          aria-label={`${firm.name} - ${ui.brandAriaSuffix}`}
        >
          <FirmLogo className="brand-logo-svg" />
          <span className="brand-copy">
            <span className="brand-name">{firm.name}</span>
            <span className="brand-sub">{firm.tagline}</span>
          </span>
        </a>

        <nav className="desktop-nav" aria-label={ui.navAria}>
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={isInner && link.href.startsWith("#") ? `${homePath}${link.href}` : link.href}
              className="nav-link"
              onClick={(e) => handleNavClick(e, link.href)}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <a
            href={altPath}
            hrefLang={altLang === "ar" ? "ar-IL" : "he-IL"}
            lang={altLang}
            className="lang-switch-btn"
            aria-label={ui.switchLangAria}
            onClick={handleLangClick}
          >
            <Globe size={15} aria-hidden="true" />
            <span>{ui.switchLangLabel}</span>
          </a>

          <a
            href={firm.phoneHref}
            className="btn btn-primary header-btn header-phone-btn"
            aria-label={`${ui.callAriaPrefix} ${firm.phoneDisplay}`}
            onClick={() =>
              trackLeadEvent("phone_click", { source: "header", lang })
            }
          >
            <Phone size={16} aria-hidden="true" />
            <span className="ltr-num">{firm.phoneDisplay}</span>
          </a>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp header-btn header-wa-btn"
            onClick={() =>
              trackLeadEvent("whatsapp_click", { source: "header", lang })
            }
          >
            <WhatsAppIcon size={17} />
            <span>{ui.whatsappQuick}</span>
          </a>

          <button
            ref={menuBtnRef}
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? ui.closeMenu : ui.openMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <X size={22} aria-hidden="true" />
            ) : (
              <Menu size={22} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Scroll-linked reading progress hairline */}
      <motion.div
        className="scroll-progress-bar"
        style={{ scaleX: smoothProgress }}
        aria-hidden="true"
      />

      <div
        id="mobile-nav-drawer"
        className={`mobile-drawer${menuOpen ? " open" : ""}`}
        hidden={!menuOpen}
      >
        <nav aria-label={ui.mobileNavAria}>
          <ul className="mobile-nav-list">
            {navLinks.map((link, idx) => (
              <li key={link.href}>
                <a
                  ref={idx === 0 ? firstDrawerLinkRef : undefined}
                  href={isInner && link.href.startsWith("#") ? `${homePath}${link.href}` : link.href}
                  className="mobile-nav-link"
                  onClick={(e) => handleNavClick(e, link.href)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mobile-drawer-actions">
            <a
              href={firm.phoneHref}
              className="btn btn-primary"
              onClick={() => {
                trackLeadEvent("phone_click", {
                  source: "mobile_drawer",
                  lang,
                });
                setMenuOpen(false);
              }}
            >
              <Phone size={16} aria-hidden="true" />
              <span>{ui.callNowShort}</span>
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
              onClick={() => {
                trackLeadEvent("whatsapp_click", {
                  source: "mobile_drawer",
                  lang,
                });
                setMenuOpen(false);
              }}
            >
              <WhatsAppIcon size={16} />
              <span>{ui.whatsappShort}</span>
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
